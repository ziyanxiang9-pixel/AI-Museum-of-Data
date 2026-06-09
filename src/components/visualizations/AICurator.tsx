"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import GhostShard from "@/components/GhostShard";
import GoldenTotem from "@/components/GoldenTotem";
import { useGhostShards } from "@/context/GhostShardContext";

// ============ 类型 ============

type RecNode = {
  id: string;
  title: string;
  desc: string;
  group: "collaborative" | "content" | "explore" | "insight";
  position: [number, number, number];
  connections: string[];
};

type ActiveFilter = "all" | "collaborative" | "content" | "explore" | "insight";

// ============ 推荐数据 ============

const RECOMMENDATION_NODES: RecNode[] = [
  {
    id: "collab",
    title: "协同过滤",
    desc: "物以类聚，人以群分——基于相似用户/物品的推荐策略。分析你的浏览模式，匹配相似访客的偏好。",
    group: "collaborative",
    position: [-30, 10, -20],
    connections: ["content", "trend", "route"],
  },
  {
    id: "content",
    title: "内容理解",
    desc: "深入理解展品本身的特征——从关键词匹配到语义嵌入。AI 已阅读了每一件展品的描述与元数据。",
    group: "content",
    position: [0, 25, 0],
    connections: ["collab", "insight", "score"],
  },
  {
    id: "explore",
    title: "探索 vs 利用",
    desc: "在推荐熟悉内容和探索未知领域之间寻找最优平衡。偶尔给你一个意想不到的惊喜。",
    group: "explore",
    position: [30, 10, -20],
    connections: ["collab", "route", "trend"],
  },
  {
    id: "trend",
    title: "趋势预测",
    desc: "分析全球数据文化趋势，预测下一个值得关注的领域。数据可视化正在成为新的通用语言。",
    group: "insight",
    position: [-20, -15, 15],
    connections: ["collab", "explore", "score"],
  },
  {
    id: "score",
    title: "影响力评估",
    desc: "AI 综合引用次数、讨论热度、跨领域影响等因素，为每件展品计算影响力评分。",
    group: "insight",
    position: [20, -15, 15],
    connections: ["content", "trend", "insight"],
  },
  {
    id: "route",
    title: "定制路线",
    desc: "根据你的兴趣向量，实时生成一条个性化观展路线——最优路径，最少重复，最大收获。",
    group: "collaborative",
    position: [0, -28, 0],
    connections: ["collab", "explore", "insight"],
  },
  {
    id: "insight",
    title: "数据洞察",
    desc: "发现展品之间隐藏的关联——蝴蝶效应、涌现现象、网络中心性。这些是 AI 才能看见的模式。",
    group: "insight",
    position: [0, 0, -35],
    connections: ["content", "score", "route"],
  },
];

// ============ 分组配色 ============

const GROUP_COLORS: Record<string, string> = {
  collaborative: "#00e5ff",
  content: "#a78bfa",
  explore: "#22c55e",
  insight: "#f59e0b",
};

const GROUP_LABELS: Record<string, string> = {
  collaborative: "协同过滤",
  content: "内容理解",
  explore: "探索与利用",
  insight: "数据洞察",
};

// ============ 3D 神经网络节点 ============

function NeuralNode({
  node,
  isActive,
  isHovered,
  scale,
  onHover,
  onUnhover,
  onClick,
}: {
  node: RecNode;
  isActive: boolean;
  isHovered: boolean;
  scale: number;
  onHover: () => void;
  onUnhover: () => void;
  onClick: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const color = GROUP_COLORS[node.group];
  const colorObj = useMemo(() => new THREE.Color(color), [color]);

  useFrame((_state, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 0.5;
    const target = isHovered ? scale * 1.4 : isActive ? scale * 1.25 : scale;
    const s = meshRef.current.scale.x;
    meshRef.current.scale.setScalar(THREE.MathUtils.lerp(s, target, 0.1));
  });

  return (
    <mesh
      ref={meshRef}
      position={node.position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover();
      }}
      onPointerOut={onUnhover}
    >
      <icosahedronGeometry args={[isActive ? 1.8 : 1.2, 1]} />
      <meshStandardMaterial
        color={colorObj}
        roughness={0.15}
        metalness={0.1}
        emissive={colorObj}
        emissiveIntensity={isActive ? 1.4 : isHovered ? 1.0 : 0.4}
        transparent
        opacity={0.9}
      />
    </mesh>
  );
}

// ============ 连线 ============

function NeuralLinks({
  nodes,
  activeFilter,
}: {
  nodes: RecNode[];
  activeFilter: ActiveFilter;
}) {
  const linesRef = useRef<THREE.LineSegments>(null);

  const { positions, colors } = useMemo(() => {
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const segments: [THREE.Vector3, THREE.Vector3][] = [];

    nodes.forEach((node) => {
      node.connections.forEach((targetId) => {
        const target = nodeMap.get(targetId);
        if (target) {
          const isVisible =
            activeFilter === "all" ||
            node.group === activeFilter ||
            target.group === activeFilter;
          if (isVisible) {
            segments.push([
              new THREE.Vector3(...node.position),
              new THREE.Vector3(...target.position),
            ]);
          }
        }
      });
    });

    const posArr = new Float32Array(segments.length * 6);
    const colArr = new Float32Array(segments.length * 6);

    segments.forEach(([a, b], i) => {
      const midColor = new THREE.Color(GROUP_COLORS[nodes.find((n) => {
        const p = new THREE.Vector3(...n.position);
        return p.distanceTo(a) < 0.1;
      })?.group ?? "collaborative"]);

      const i6 = i * 6;
      posArr[i6] = a.x;
      posArr[i6 + 1] = a.y;
      posArr[i6 + 2] = a.z;
      posArr[i6 + 3] = b.x;
      posArr[i6 + 4] = b.y;
      posArr[i6 + 5] = b.z;

      for (let j = 0; j < 6; j++) {
        colArr[i6 + j] = j < 3 ? midColor.r : midColor.g;
      }
      colArr[i6] = midColor.r;
      colArr[i6 + 1] = midColor.g;
      colArr[i6 + 2] = midColor.b;
      colArr[i6 + 3] = midColor.r;
      colArr[i6 + 4] = midColor.g;
      colArr[i6 + 5] = midColor.b;
    });

    return { positions: posArr, colors: colArr };
  }, [nodes, activeFilter]);

  return (
    <lineSegments ref={linesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.25}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </lineSegments>
  );
}

// ============ 背景星场 ============

function StarField() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 800;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 200;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 200;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 200;
    }
    return arr;
  }, []);

  useFrame(() => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += 0.0003;
    pointsRef.current.rotation.x += 0.0002;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.4}
        color="#ffffff"
        transparent
        opacity={0.35}
        depthWrite={false}
      />
    </points>
  );
}

// ============ 脉冲涟漪 ============

function PulseRipple({
  origin,
  color,
}: {
  origin: [number, number, number];
  color: string;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const startTime = useRef(performance.now());

  useFrame(() => {
    if (!ringRef.current) return;
    const elapsed = (performance.now() - startTime.current) * 0.001;
    ringRef.current.scale.setScalar(elapsed * 3);
    const mat = ringRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = Math.max(0, 0.5 - elapsed * 0.4);
  });

  return (
    <mesh ref={ringRef} position={origin} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[2, 2.3, 64]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.5}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// ============ 主组件 ============

export default function AICurator() {
  const { isAllCaptured } = useGhostShards();
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [ripples, setRipples] = useState<
    { id: number; origin: [number, number, number]; color: string }[]
  >([]);
  const rippleIdRef = useRef(0);

  const handleNodeClick = useCallback(
    (node: RecNode) => {
      setSelectedNode((prev) => (prev === node.id ? null : node.id));
      setActiveFilter(node.group);
      // 发射涟漪
      const id = ++rippleIdRef.current;
      const color = GROUP_COLORS[node.group];
      setRipples((prev) => [...prev.slice(-4), { id, origin: node.position, color }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 1500);
    },
    [],
  );

  const selected = RECOMMENDATION_NODES.find((n) => n.id === selectedNode);

  return (
    <div className="relative w-full h-[850px] rounded-2xl overflow-hidden border border-white/[0.08]">
      {/* ========== 3D 场景 ========== */}
      <Canvas camera={{ position: [0, 15, 70], fov: 55 }}>
        <color attach="background" args={["#050510"]} />
        <ambientLight intensity={0.6} />
        <pointLight position={[20, 30, 20]} intensity={0.8} color="#ffffff" />

        <StarField />
        <NeuralLinks nodes={RECOMMENDATION_NODES} activeFilter={activeFilter} />

        {RECOMMENDATION_NODES.map((node) => (
          <NeuralNode
            key={node.id}
            node={node}
            isActive={
              activeFilter === "all" ||
              node.group === activeFilter ||
              selectedNode === node.id
            }
            isHovered={hoveredNode === node.id}
            scale={selectedNode === node.id ? 2.5 : 1.8}
            onHover={() => setHoveredNode(node.id)}
            onUnhover={() => setHoveredNode(null)}
            onClick={() => handleNodeClick(node)}
          />
        ))}

        {/* 涟漪 */}
        {ripples.map((r) => (
          <PulseRipple key={r.id} origin={r.origin} color={r.color} />
        ))}

        {/* 幽灵水晶 — 位于网络中心，容易点击 */}
        <GhostShard slug="ai-curator" position={[0, 5, 10]} scale={2.5} />

        {isAllCaptured && <GoldenTotem />}

        <OrbitControls
          enableZoom
          enablePan
          autoRotate
          autoRotateSpeed={0.25}
          enableDamping
          dampingFactor={0.08}
          minDistance={30}
          maxDistance={150}
        />
      </Canvas>

      {/* ========== 覆盖层 UI ========== */}
      {/* 顶部标题 */}
      <div className="absolute top-5 left-5 z-10 pointer-events-none">
        <p className="font-sans text-[0.6rem] font-light uppercase tracking-[0.22em] text-white/25">
          AI Recommendation Engine
        </p>
        <p className="mt-1 font-serif text-[1.3rem] font-normal tracking-[-0.01em] text-white/85">
          AI Curator
        </p>
        <p className="mt-1 font-sans text-[0.65rem] font-light text-white/35 max-w-[240px] leading-relaxed">
          点击神经网络中的节点，探索 AI 如何策展
        </p>
      </div>

      {/* 图例按钮 */}
      <div className="absolute top-5 right-5 z-20 flex flex-wrap gap-2 max-w-[280px] justify-end">
        <button
          type="button"
          onClick={() => {
            setActiveFilter("all");
            setSelectedNode(null);
          }}
          className={`px-2.5 py-1 rounded-full text-[0.6rem] border transition-all duration-300 ${
            activeFilter === "all"
              ? "border-white/30 bg-white/10 text-white"
              : "border-white/5 bg-black/40 text-white/50 hover:border-white/15"
          }`}
        >
          全部
        </button>
        {(Object.entries(GROUP_COLORS) as [string, string][]).map(([group, color]) => (
          <button
            key={group}
            type="button"
            onClick={() => {
              setActiveFilter(group as ActiveFilter);
              setSelectedNode(null);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.6rem] border transition-all duration-300 ${
              activeFilter === group
                ? "border-white/30 bg-white/10 text-white"
                : "border-white/5 bg-black/40 text-white/50 hover:border-white/15"
            }`}
            style={{
              boxShadow:
                activeFilter === group ? `0 0 12px ${color}33` : "none",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            {GROUP_LABELS[group]}
          </button>
        ))}
      </div>

      {/* 底部详情卡片 */}
      <AnimatePresence mode="wait">
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-6 left-6 right-6 z-10 max-w-xl mx-auto"
          >
            <div
              className="rounded-xl border bg-[#0a0a14]/90 backdrop-blur-xl p-6"
              style={{
                borderColor: `${GROUP_COLORS[selected.group]}33`,
                boxShadow: `0 0 40px -12px ${GROUP_COLORS[selected.group]}22`,
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: GROUP_COLORS[selected.group] }}
                />
                <span
                  className="text-[0.6rem] uppercase tracking-[0.16em] font-light"
                  style={{ color: GROUP_COLORS[selected.group] }}
                >
                  {GROUP_LABELS[selected.group]}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white/90">
                {selected.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">
                {selected.desc}
              </p>
              <div className="mt-3 flex items-center gap-2 text-[0.6rem] text-white/25">
                <span>连接至：</span>
                {selected.connections.map((cid) => {
                  const target = RECOMMENDATION_NODES.find((n) => n.id === cid);
                  return target ? (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => {
                        const node = RECOMMENDATION_NODES.find((n) => n.id === cid);
                        if (node) handleNodeClick(node);
                      }}
                      className="px-2 py-0.5 rounded-full border border-white/10 hover:border-white/25 hover:text-white/50 transition-all"
                    >
                      {target.title}
                    </button>
                  ) : null;
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
