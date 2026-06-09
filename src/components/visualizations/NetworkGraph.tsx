"use client";

import { useCallback, useMemo, useRef, useEffect } from "react";
import ForceGraph3D, {
  type NodeObject,
  type LinkObject,
} from "react-force-graph-3d";
import * as THREE from "three";
import { useExhibitModal } from "@/hooks/useExhibitModal";
import { useGhostShards } from "@/context/GhostShardContext";

// ============ 类型 ============

type GraphNode = NodeObject & {
  id: string;
  group: "foundation" | "algorithm" | "breakthrough" | "application";
  desc: string;
  year?: string;
};

type GraphLink = LinkObject & {
  source: string;
  target: string;
  label?: string;
};

// ============ 真实 AI/数据科学知识图谱数据 ============

function buildGraphData() {
  const nodes: GraphNode[] = [
    // ---- foundation: 数学与统计基础 ----
    { id: "概率论", group: "foundation", desc: "研究随机现象的数学分支，AI 推理的基石。", year: "1654" },
    { id: "线性代数", group: "foundation", desc: "向量空间与矩阵运算，所有神经网络的计算语言。", year: "1844" },
    { id: "微积分", group: "foundation", desc: "变化率与累积的研究，梯度下降的数学根基。", year: "1684" },
    { id: "贝叶斯定理", group: "foundation", desc: "条件概率公式，现代概率推断的核心。", year: "1763" },
    { id: "信息论", group: "foundation", desc: "香农创立的信息度量体系，熵与互信息的来源。", year: "1948" },
    { id: "统计学", group: "foundation", desc: "数据收集、分析与推断的科学体系。", year: "1900" },

    // ---- algorithm: 核心算法 ----
    { id: "梯度下降", group: "algorithm", desc: "沿梯度反方向迭代寻找函数最小值的优化算法。", year: "1847" },
    { id: "反向传播", group: "algorithm", desc: "通过链式法则计算多层网络每一参数的梯度。", year: "1986" },
    { id: "卷积运算", group: "algorithm", desc: "滑动窗口提取局部特征的数学操作，CNN 的核心。", year: "1989" },
    { id: "注意力机制", group: "algorithm", desc: "让模型动态聚焦输入的加权方法，Transformer 的引擎。", year: "2017" },
    { id: "强化学习", group: "algorithm", desc: "智能体通过试错与环境交互学习最优策略。", year: "1989" },
    { id: "自编码器", group: "algorithm", desc: "无监督学习中将输入压缩再重建的神经网络。", year: "1986" },

    // ---- breakthrough: 里程碑突破 ----
    { id: "感知机", group: "breakthrough", desc: "Rosenblatt 1958 年发明的第一个可学习神经网络模型。", year: "1958" },
    { id: "反向传播论文", group: "breakthrough", desc: "Rumelhart、Hinton、Williams 1986 年发表的里程碑论文。", year: "1986" },
    { id: "AlexNet", group: "breakthrough", desc: "2012 年 ImageNet 夺冠，深度学习革命的标志性事件。", year: "2012" },
    { id: "GAN 诞生", group: "breakthrough", desc: "Goodfellow 2014 年提出生成对抗网络，开启 Generative AI 时代。", year: "2014" },
    { id: "Transformer", group: "breakthrough", desc: "\"Attention Is All You Need\" — 2017 年改变 NLP 历史的论文。", year: "2017" },
    { id: "GPT 系列", group: "breakthrough", desc: "OpenAI 的自回归语言模型，从 GPT-1 到 GPT-4 的进化之路。", year: "2018" },

    // ---- application: 应用领域 ----
    { id: "计算机视觉", group: "application", desc: "让机器识别和理解图像与视频的技术领域。", year: "1966" },
    { id: "自然语言处理", group: "application", desc: "机器理解、生成和翻译人类语言的研究方向。", year: "1950" },
    { id: "推荐系统", group: "application", desc: "分析用户偏好进行个性化内容推送的算法体系。", year: "1994" },
    { id: "自动驾驶", group: "application", desc: "融合感知、规划、控制的自主导航系统。", year: "1986" },
    { id: "蛋白质折叠", group: "application", desc: "DeepMind AlphaFold 用 AI 预测蛋白质 3D 结构。", year: "2020" },
    { id: "AI 艺术生成", group: "application", desc: "DALL·E、Stable Diffusion 等模型的创造性应用。", year: "2021" },
  ];

  const links: GraphLink[] = [
    { source: "线性代数", target: "卷积运算", label: "矩阵乘法" },
    { source: "微积分", target: "梯度下降", label: "导数" },
    { source: "概率论", target: "贝叶斯定理", label: "条件概率" },
    { source: "统计学", target: "反向传播", label: "参数估计" },
    { source: "信息论", target: "注意力机制", label: "互信息" },
    { source: "贝叶斯定理", target: "强化学习", label: "先验更新" },
    { source: "梯度下降", target: "反向传播论文", label: "核心优化" },
    { source: "卷积运算", target: "AlexNet", label: "CNN 基础" },
    { source: "反向传播", target: "感知机", label: "训练方法" },
    { source: "注意力机制", target: "Transformer", label: "自注意力" },
    { source: "自编码器", target: "GAN 诞生", label: "生成架构" },
    { source: "反向传播", target: "GPT 系列", label: "训练范式" },
    { source: "AlexNet", target: "计算机视觉", label: "图像识别" },
    { source: "Transformer", target: "自然语言处理", label: "语言模型" },
    { source: "GAN 诞生", target: "AI 艺术生成", label: "图像生成" },
    { source: "GPT 系列", target: "推荐系统", label: "内容理解" },
    { source: "感知机", target: "自动驾驶", label: "感知模块" },
    { source: "AlexNet", target: "蛋白质折叠", label: "结构预测" },
    { source: "自然语言处理", target: "注意力机制", label: "核心机制" },
    { source: "计算机视觉", target: "卷积运算", label: "特征提取" },
    { source: "蛋白质折叠", target: "统计学", label: "共进化分析" },
    { source: "AI 艺术生成", target: "概率论", label: "扩散过程" },
    { source: "强化学习", target: "自动驾驶", label: "决策规划" },
    { source: "推荐系统", target: "信息论", label: "信息检索" },
  ];

  return { nodes, links };
}

// ============ 分组配色 ============

const GROUP_COLORS: Record<GraphNode["group"], string> = {
  foundation: "#60a5fa",
  algorithm: "#22c55e",
  breakthrough: "#f59e0b",
  application: "#ec4899",
};

const GROUP_LABELS: Record<GraphNode["group"], string> = {
  foundation: "数学根基",
  algorithm: "核心算法",
  breakthrough: "里程碑",
  application: "应用领域",
};

// ============ 3D 节点球体（带光晕） ============

function makeNodeSphere(color: string, isHighlighted: boolean) {
  const group = new THREE.Group();

  // 外层光晕球
  const glowGeo = new THREE.SphereGeometry(isHighlighted ? 8 : 5, 32, 32);
  const glowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity: isHighlighted ? 0.25 : 0.1,
    depthWrite: false,
  });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  group.add(glow);

  // 内层实体球
  const coreGeo = new THREE.SphereGeometry(isHighlighted ? 4 : 2.8, 32, 32);
  const coreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: 0.25,
    metalness: 0.1,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.4,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  return group;
}

// ============ 主组件 ============

export type NetworkGraphProps = {
  highlightGroup?: GraphNode["group"] | null;
  onNodeSelect?: (node: GraphNode) => void;
  onGroupChange?: (group: GraphNode["group"] | null) => void;
};

export default function NetworkGraph({
  highlightGroup = null,
  onNodeSelect,
  onGroupChange,
}: NetworkGraphProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fgRef = useRef<any>(null);
  const { openModal } = useExhibitModal();
  const { nodes, links } = useMemo(() => buildGraphData(), []);

  // 当 highlightGroup 变化时，镜头飞向对应组的质心
  useEffect(() => {
    if (!highlightGroup || !fgRef.current) return;
    const groupNodes = nodes.filter((n) => n.group === highlightGroup);
    if (groupNodes.length === 0) return;

    const avgX = groupNodes.reduce((s, n) => s + (n.x ?? 0), 0) / groupNodes.length;
    const avgY = groupNodes.reduce((s, n) => s + (n.y ?? 0), 0) / groupNodes.length;
    const avgZ = groupNodes.reduce((s, n) => s + (n.z ?? 0), 0) / groupNodes.length;

    fgRef.current.cameraPosition(
      { x: avgX + 60, y: avgY + 30, z: avgZ + 100 },
      { x: avgX, y: avgY, z: avgZ },
      1200,
    );
  }, [highlightGroup, nodes]);

  // ---- 幽灵水晶（raw Three.js 注入到 ForceGraph3D 场景） ----
  const { capturedShards, captureShard, getExhibitionColor } = useGhostShards();
  const ghostColor = getExhibitionColor("hidden-connections");
  const ghostRef = useRef<{
    group: THREE.Group;
    core: THREE.Mesh;
    wire: THREE.Mesh;
    glow: THREE.PointLight;
    hitSphere: THREE.Mesh;
    hoverRing: THREE.Mesh;
    trailParticles: THREE.Points;
    burstParticles: THREE.Points;
    burstVelocities: Float32Array;
    state: "idle" | "hovered" | "capturing" | "captured";
    captureProgress: number;
    seed: number;
  } | null>(null);
  const ghostAnimRef = useRef<number>(0);
  const ghostHoveredRef = useRef(false);

  useEffect(() => {
    const fg = fgRef.current;
    if (!fg) return;
    const slug = "hidden-connections";
    if (capturedShards.includes(slug)) return;

    const initGhost = () => {
      const scene = fg.scene();
      if (!scene) return;
      if (ghostRef.current) return;

      const seed = Math.random() * 100;
      const GHOST_SCALE = 3;
      const basePos: [number, number, number] = [30, 25, 0];
      const color = new THREE.Color(ghostColor);

      // ---- 创建 group ----
      const group = new THREE.Group();
      group.position.set(...basePos);
      scene.add(group);

      // ---- 核心晶体（icosahedron） ----
      const coreGeo = new THREE.IcosahedronGeometry(1.2, 0);
      const coreMat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.12,
        metalness: 0.05,
        emissive: color,
        emissiveIntensity: 1.8,
        transparent: true,
        opacity: 0.92,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.scale.setScalar(GHOST_SCALE);
      group.add(core);

      // ---- 线框外壳 ----
      const wireGeo = new THREE.IcosahedronGeometry(1.2, 1);
      const wireMat = new THREE.MeshBasicMaterial({
        color,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      });
      const wire = new THREE.Mesh(wireGeo, wireMat);
      wire.scale.setScalar(GHOST_SCALE * 1.25);
      group.add(wire);

      // ---- 点光源 ----
      const glow = new THREE.PointLight(color, 2.5, 12 * GHOST_SCALE, 2);
      group.add(glow);

      // ---- 不可见碰撞球（用于 hit test） ----
      const hitGeo = new THREE.SphereGeometry(GHOST_SCALE * 6, 16, 16);
      const hitMat = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const hitSphere = new THREE.Mesh(hitGeo, hitMat);
      hitSphere.name = "ghost-hitbox";
      group.add(hitSphere);

      // ---- 悬浮指示环 ----
      const ringGeo = new THREE.RingGeometry(GHOST_SCALE * 5.1, GHOST_SCALE * 6.3, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const hoverRing = new THREE.Mesh(ringGeo, ringMat);
      hoverRing.rotation.set(Math.PI / 2, 0, 0);
      hoverRing.visible = false;
      group.add(hoverRing);

      // ---- 轨道轨迹粒子 ----
      const trailCount = 25;
      const tPos = new Float32Array(trailCount * 3);
      const tSpeeds = new Float32Array(trailCount);
      const tPhases = new Float32Array(trailCount);
      for (let i = 0; i < trailCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const radius = 2.2 + Math.random() * 2.8;
        tPos[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
        tPos[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * radius;
        tPos[i * 3 + 2] = Math.cos(phi) * radius;
        tSpeeds[i] = 0.3 + Math.random() * 0.9;
        tPhases[i] = Math.random() * Math.PI * 2;
      }
      const tGeo = new THREE.BufferGeometry();
      tGeo.setAttribute("position", new THREE.BufferAttribute(tPos, 3));
      const tMat = new THREE.PointsMaterial({
        color,
        size: 0.12 * GHOST_SCALE,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const trailParticles = new THREE.Points(tGeo, tMat);
      group.add(trailParticles);

      // ---- 捕获爆炸粒子（预创建，默认不可见） ----
      const burstCount = 80;
      const bPos = new Float32Array(burstCount * 3);
      const bVel = new Float32Array(burstCount * 3);
      for (let i = 0; i < burstCount; i++) {
        bPos[i * 3] = (Math.random() - 0.5) * 0.3;
        bPos[i * 3 + 1] = (Math.random() - 0.5) * 0.3;
        bPos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
        const speed = 3 + Math.random() * 12;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        bVel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        bVel[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
        bVel[i * 3 + 2] = Math.cos(phi) * speed;
      }
      const bGeo = new THREE.BufferGeometry();
      bGeo.setAttribute("position", new THREE.BufferAttribute(bPos, 3));
      const bMat = new THREE.PointsMaterial({
        color,
        size: 0.25 * GHOST_SCALE,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const burstParticles = new THREE.Points(bGeo, bMat);
      burstParticles.visible = false;
      group.add(burstParticles);

      ghostRef.current = {
        group,
        core,
        wire,
        glow,
        hitSphere,
        hoverRing,
        trailParticles,
        burstParticles,
        burstVelocities: bVel,
        state: "idle",
        captureProgress: 0,
        seed,
      };

      // ---- 点击 & 悬浮检测 (raycaster) ----
      const raycaster = new THREE.Raycaster();
      raycaster.far = 200;
      const mouse = new THREE.Vector2();
      const canvas = fg.renderer().domElement;

      const onMouseMove = (e: MouseEvent) => {
        if (!ghostRef.current || ghostRef.current.state === "captured") return;
        const rect = canvas.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, fg.camera() as THREE.PerspectiveCamera);
        const hits = raycaster.intersectObject(ghostRef.current.hitSphere, false);
        const wasHovered = ghostHoveredRef.current;
        ghostHoveredRef.current = hits.length > 0;
        if (ghostHoveredRef.current !== wasHovered) {
          document.body.style.cursor = ghostHoveredRef.current ? "pointer" : "";
        }
        if (ghostRef.current && ghostRef.current.state === "idle") {
          ghostRef.current.state = ghostHoveredRef.current ? "hovered" : "idle";
        }
        if (ghostRef.current) {
          ghostRef.current.hoverRing.visible = ghostHoveredRef.current;
          (ghostRef.current.hoverRing.material as THREE.MeshBasicMaterial).opacity =
            ghostHoveredRef.current ? 0.35 : 0;
        }
      };

      const onClick = (e: MouseEvent) => {
        if (!ghostRef.current) return;
        const g = ghostRef.current;
        if (g.state !== "idle" && g.state !== "hovered") return;

        const rect = canvas.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, fg.camera() as THREE.PerspectiveCamera);
        const hits = raycaster.intersectObject(g.hitSphere, false);
        if (hits.length > 0) {
          captureShard(slug);
          g.state = "capturing";
          g.captureProgress = 0;
          g.burstParticles.visible = true;
          g.hoverRing.visible = false;
          (g.burstParticles.material as THREE.PointsMaterial).opacity = 0.95;
        }
      };

      canvas.addEventListener("mousemove", onMouseMove);
      canvas.addEventListener("click", onClick);

      // ---- 动画循环 ----
      const animate = () => {
        const g = ghostRef.current;
        if (!g) return;
        const t = performance.now() * 0.001 + g.seed;

        if (g.state === "idle" || g.state === "hovered") {
          const isHover = g.state === "hovered";

          // 浮动
          const bobAmp = isHover ? 0.3 : 0.6;
          const bobSpeed = isHover ? 1.6 : 0.7;
          g.group.position.set(
            basePos[0] + Math.sin(t * 0.5 + seed * 0.01) * 0.4,
            basePos[1] + Math.sin(t * bobSpeed + seed * 0.001) * bobAmp,
            basePos[2] + Math.cos(t * 0.35 + seed * 0.01) * 0.4,
          );

          // 旋转
          const rotSpeed = isHover ? 1.8 : 0.6;
          g.core.rotation.y += 0.016 * rotSpeed;
          g.core.rotation.x += 0.016 * rotSpeed * 0.4;
          g.wire.rotation.y -= 0.016 * rotSpeed * 0.7;
          g.wire.rotation.z += 0.016 * rotSpeed * 0.3;

          // 缩放
          const target = isHover ? GHOST_SCALE * 1.25 : GHOST_SCALE;
          g.core.scale.setScalar(THREE.MathUtils.lerp(g.core.scale.x, target, 0.12));
          g.wire.scale.setScalar(g.core.scale.x * 1.25);
          g.hitSphere.scale.setScalar(g.core.scale.x * 1.4);

          // 发光
          const pulse =
            Math.sin(t * 3.5 + seed * 0.01) * 0.6 +
            Math.sin(t * 7.1 + seed * 0.03) * 0.3;
          g.glow.intensity = (isHover ? 5 : 2.5) + pulse;
          g.glow.distance = (isHover ? 20 : 12) * GHOST_SCALE;
          (g.core.material as THREE.MeshStandardMaterial).emissiveIntensity =
            isHover ? 3.5 + pulse * 0.8 : 1.8 + pulse * 0.5;
          (g.wire.material as THREE.MeshBasicMaterial).opacity =
            isHover ? 0.7 + Math.sin(t * 6) * 0.15 : 0.35 + Math.sin(t * 4) * 0.1;

          // 轨迹粒子
          const tPosArr = g.trailParticles.geometry.attributes.position.array as Float32Array;
          for (let i = 0; i < 25; i++) {
            const i3 = i * 3;
            const idx = i;
            // 使用预存的 speeds 和 phases（从 trail 创建时保存）
            const speed = 0.3 + (idx * 0.037) % 0.9;
            const phase = (idx * 0.251) % (Math.PI * 2);
            const theta2 = t * speed * 1.5 * (isHover ? 1.8 : 1) + phase;
            const phi2 = phase * 2;
            const r = 2.5 + Math.sin(t * speed + phase) * 1.2;
            tPosArr[i3] = Math.sin(phi2) * Math.cos(theta2) * r;
            tPosArr[i3 + 1] = Math.sin(phi2) * Math.sin(theta2) * r;
            tPosArr[i3 + 2] = Math.cos(phi2) * r;
          }
          g.trailParticles.geometry.attributes.position.needsUpdate = true;
          (g.trailParticles.material as THREE.PointsMaterial).opacity = isHover ? 0.85 : 0.55;
        }

        if (g.state === "capturing") {
          g.captureProgress += 0.025; // ~0.67s
          const p = Math.min(g.captureProgress, 1);

          const easeOutBack = 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2);
          g.core.scale.setScalar(Math.max((1 - easeOutBack) * GHOST_SCALE, 0.001));
          g.wire.scale.setScalar(Math.max((1 - easeOutBack) * GHOST_SCALE * 1.25, 0.001));
          g.glow.intensity = 6 * (1 - Math.min(p * 1.5, 1));
          g.core.rotation.y += 0.2;
          g.core.rotation.x += 0.13;

          // 爆炸粒子
          const bPosArr = g.burstParticles.geometry.attributes.position.array as Float32Array;
          const wp = new THREE.Vector3();
          g.group.getWorldPosition(wp);
          const eased = 1 - Math.pow(2, -10 * p);
          for (let i = 0; i < 80; i++) {
            const i3 = i * 3;
            bPosArr[i3] = wp.x + g.burstVelocities[i3] * eased;
            bPosArr[i3 + 1] = wp.y + g.burstVelocities[i3 + 1] * eased;
            bPosArr[i3 + 2] = wp.z + g.burstVelocities[i3 + 2] * eased;
          }
          g.burstParticles.geometry.attributes.position.needsUpdate = true;
          (g.burstParticles.material as THREE.PointsMaterial).opacity = 0.95 * (1 - eased);

          if (p >= 1) {
            g.state = "captured";
            g.group.visible = false;
            g.burstParticles.visible = false;
            canvas.removeEventListener("mousemove", onMouseMove);
            canvas.removeEventListener("click", onClick);
            document.body.style.cursor = "";
            return;
          }
        }

        ghostAnimRef.current = requestAnimationFrame(animate);
      };

      ghostAnimRef.current = requestAnimationFrame(animate);

      return () => {
        canvas.removeEventListener("mousemove", onMouseMove);
        canvas.removeEventListener("click", onClick);
        cancelAnimationFrame(ghostAnimRef.current);
        document.body.style.cursor = "";
      };
    };

    const timer = setTimeout(initGhost, 1200);
    return () => clearTimeout(timer);
  }, [capturedShards, captureShard, ghostColor]);

  // 节点点击 → 打开弹窗
  const handleNodeClick = useCallback(
    (node: NodeObject) => {
      const n = node as GraphNode;
      onNodeSelect?.(n);
      openModal({
        title: n.id,
        subtitle: `${GROUP_LABELS[n.group]}${n.year ? ` · ${n.year}` : ""}`,
        description: n.desc,
      });
    },
    [openModal, onNodeSelect],
  );

  // 节点 3D 外观
  const nodeThreeObject = useCallback(
    (node: NodeObject) => {
      const n = node as GraphNode;
      const color = GROUP_COLORS[n.group];
      const isHL = highlightGroup === n.group;
      return makeNodeSphere(color, isHL);
    },
    [highlightGroup],
  );

  // 链接颜色
  const linkColor = useCallback(
    (link: LinkObject) => {
      if (!highlightGroup) return "rgba(255,255,255,0.06)";
      const src = (link.source as GraphNode).group;
      const tgt = (link.target as GraphNode).group;
      if (src === highlightGroup || tgt === highlightGroup) {
        const color = GROUP_COLORS[highlightGroup];
        return `rgba(${hexToRgb(color)},0.55)`;
      }
      return "rgba(255,255,255,0.03)";
    },
    [highlightGroup],
  );

  const linkWidth = useCallback(
    (link: LinkObject) => {
      if (!highlightGroup) return 0.4;
      const src = (link.source as GraphNode).group;
      const tgt = (link.target as GraphNode).group;
      return src === highlightGroup || tgt === highlightGroup ? 1.8 : 0.3;
    },
    [highlightGroup],
  );

  return (
    <div className="relative w-full h-[700px] rounded-2xl overflow-hidden border border-white/[0.08]">
      {/* 底部渐变遮罩 */}
      <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none z-10 bg-gradient-to-t from-[#08080c]/80 to-transparent" />

      {/* 图例按钮 */}
      <div className="absolute top-5 right-5 z-20 flex flex-wrap gap-2">
        {(Object.entries(GROUP_COLORS) as [GraphNode["group"], string][]).map(
          ([group, color]) => {
            const active = highlightGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => onGroupChange?.(active ? null : group)}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[0.65rem]
                  border transition-all duration-300
                  ${
                    active
                      ? "border-white/30 bg-white/10 text-white shadow-[0_0_12px_rgba(var(--legend-glow),0.3)]"
                      : "border-white/5 bg-black/40 text-white/50 hover:border-white/15 hover:text-white/70"
                  }
                `}
                style={{
                  ["--legend-glow" as string]: hexToRgb(color),
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: color, boxShadow: active ? `0 0 8px ${color}` : "none" }}
                />
                {GROUP_LABELS[group]}
              </button>
            );
          },
        )}
      </div>

      {/* 3D 力图 */}
      <ForceGraph3D
        ref={fgRef}
        graphData={{ nodes, links }}
        nodeThreeObject={nodeThreeObject}
        nodeLabel={(node) => {
          const n = node as GraphNode;
          return `${n.id}${n.year ? ` (${n.year})` : ""}\n${n.desc}`;
        }}
        linkColor={linkColor}
        linkWidth={linkWidth}
        linkDirectionalParticles={highlightGroup ? 3 : 0}
        linkDirectionalParticleWidth={1.2}
        linkDirectionalParticleColor={() =>
          highlightGroup
            ? `rgba(${hexToRgb(GROUP_COLORS[highlightGroup])},0.8)`
            : "rgba(255,255,255,0)"
        }
        linkDirectionalParticleSpeed={0.005}
        onNodeClick={handleNodeClick}
        backgroundColor="#08080c"
        showNavInfo={false}
        enableNodeDrag={false}
        cooldownTicks={80}
        warmupTicks={20}
        onEngineStop={() => {
          fgRef.current?.cameraPosition(
            { x: 0, y: 20, z: 200 },
            { x: 0, y: 0, z: 0 },
            2000,
          );
        }}
        height={700}
        width={typeof window !== "undefined" ? Math.min(window.innerWidth * 0.85, 1400) : 1200}
      />
    </div>
  );
}

// ============ 工具函数 ============

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}
