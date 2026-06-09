"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { ExhibitionAmbientCanvas } from "@/components/exhibition/ExhibitionAmbient";
import { ParallaxLayer } from "@/components/fx/ParallaxLayer";
import { CINEMATIC_EASE } from "@/lib/motion";
import type { Exhibition } from "@/data/exhibitions";
import { motion, useReducedMotion, type MotionValue } from "framer-motion";
import { useExhibitModal } from "@/hooks/useExhibitModal";
import {
  ExhibitDetailModal,
  EXHIBIT_DESCRIPTIONS,
  EXHIBIT_METRICS,
} from "@/components/exhibition/ExhibitDetailModal";

// ============ 动态导入可视化组件（禁用 SSR） ============

const NetworkGraph = dynamic(
  () => import("@/components/visualizations/NetworkGraph").then((mod) => mod.default),
  { ssr: false },
);
const RandomWorldsParticles = dynamic(
  () => import("@/components/visualizations/RandomWorldsParticles").then((mod) => mod.default),
  { ssr: false },
);
const PatternsInChaos = dynamic(
  () => import("@/components/visualizations/PatternsInChaos").then((mod) => mod.default),
  { ssr: false },
);
const AICurator = dynamic(
  () => import("@/components/visualizations/AICurator").then((mod) => mod.default),
  { ssr: false },
);

// ============ 动画变体 ============

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.14, delayChildren: 0.35 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.1, ease: CINEMATIC_EASE },
  },
};

// ============ 类型 ============

type ExhibitionPageContentProps = {
  exhibition: Exhibition;
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
};

/** 每张卡片的数据结构 */
type GalleryCard = {
  title: string;
  desc: string;
  /** 用于联动的分组标签（Hidden Connections 专用） */
  group?: "foundation" | "algorithm" | "breakthrough" | "application";
  /** 用于联动的参数标签（Random Worlds / Patterns in Chaos 专用） */
  param?: string;
};

// ============ 各展厅的卡片数据 ============

const GALLERY_CARDS: Record<string, GalleryCard[]> = {
  "hidden-connections": [
    {
      title: "数学根基",
      desc: "概率论、线性代数、微积分——这些数学分支是 AI 大厦的地基。点击在 3D 图谱中高亮基础学科节点。",
      group: "foundation",
    },
    {
      title: "核心算法",
      desc: "梯度下降、反向传播、注意力机制——它们是推动 AI 前进的引擎。点击在 3D 图谱中高亮算法节点。",
      group: "algorithm",
    },
    {
      title: "里程碑突破",
      desc: "从感知机到 Transformer，每一次突破都重新定义了可能。点击在 3D 图谱中高亮里程碑节点。",
      group: "breakthrough",
    },
    {
      title: "应用领域",
      desc: "计算机视觉、NLP、蛋白质折叠——AI 正在各个领域落地。点击在 3D 图谱中高亮应用节点。",
      group: "application",
    },
  ],
  "random-worlds": [
    {
      title: "粒子密度",
      desc: "调整 3D 场景中随机粒子的数量——从稀疏星点到璀璨银河。点击切换密度级别。",
      param: "density",
    },
    {
      title: "扩散半径",
      desc: "控制粒子在空间中的分布范围——从紧密星团到广袤宇宙。点击切换扩散半径。",
      param: "radius",
    },
    {
      title: "混沌系数",
      desc: "调节粒子运动的不确定性——从有序轨道到布朗运动。点击切换混沌程度。",
      param: "chaos",
    },
  ],
  "patterns-in-chaos": [
    {
      title: "洛伦兹吸引子",
      desc: "蝴蝶效应的数学化身——两条相邻轨迹以指数速度分离。当前展出的经典混沌系统。",
      param: "lorenz",
    },
    {
      title: "分形结构",
      desc: "曼德勃罗集合的无限自相似性——放大任意局部，都能看到与整体相似的形态。",
      param: "fractal",
    },
    {
      title: "复杂涌现",
      desc: "简单规则 + 大量迭代 = 不可预测的集体行为。蚁群、鸟群、神经元皆为实例。",
      param: "emergence",
    },
  ],
  "ai-curator": [
    {
      title: "协同过滤",
      desc: "物以类聚，人以群分——基于相似用户/物品的推荐策略。点击查看 AI 策展的第一个算法。",
      param: "collaborative",
    },
    {
      title: "内容理解",
      desc: "深入理解展品本身的特征——从关键词匹配到语义嵌入。点击查看 AI 如何理解内容。",
      param: "content",
    },
    {
      title: "探索与利用",
      desc: "在推荐熟悉内容和探索未知领域之间寻找最优平衡。点击查看 AI 策展的核心权衡。",
      param: "explore",
    },
  ],
};

// ============ 组件 ============

export function ExhibitionPageContent({
  exhibition,
  parallaxX,
  parallaxY,
}: ExhibitionPageContentProps) {
  const reduceMotion = useReducedMotion();

  // ---- 展品详情弹窗 ----
  const { isOpen, exhibitData, openModal, closeModal } = useExhibitModal();

  // ---- 卡片-3D 联动状态 ----
  const [activeGroup, setActiveGroup] = useState<
    "foundation" | "algorithm" | "breakthrough" | "application" | null
  >(null);
  const [focusParam, setFocusParam] = useState<string | null>(null);
  const [paramValue, setParamValue] = useState<number>(0);
  const [activeShape, setActiveShape] = useState<"lorenz" | "fractal" | "emergence">("lorenz");

  const modalDescription =
    EXHIBIT_DESCRIPTIONS[exhibition.slug] ?? exhibition.curatorNotes;
  const modalMetrics = EXHIBIT_METRICS[exhibition.slug];

  /** 卡片点击 → 打开弹窗 + 联动 3D 场景 */
  const handleCardClick = (card: GalleryCard) => {
    openModal({
      title: card.title,
      subtitle: `${exhibition.title} · Gallery ${exhibition.number}`,
      description: card.desc,
    });

    // 联动 3D 场景
    if (card.group) {
      setActiveGroup(card.group);
      setFocusParam(null);
    } else if (card.param) {
      const paramKey = card.param;
      setFocusParam(paramKey);
      setActiveGroup(null);

      // Patterns in Chaos: 形状切换
      if (paramKey === "lorenz" || paramKey === "fractal" || paramKey === "emergence") {
        setActiveShape(paramKey);
      }

      // 为 Random Worlds 的参数切换不同的值（循环）
      const paramCycles: Record<string, number[]> = {
        density: [500, 2000, 5000],
        radius: [100, 400, 800],
        chaos: [0.1, 0.5, 1.0],
      };
      if (paramCycles[paramKey]) {
        setParamValue((prev) => {
          const cycle = paramCycles[paramKey];
          const idx = cycle.indexOf(prev);
          return cycle[(idx + 1) % cycle.length];
        });
      }
    }
  };

  const cards = GALLERY_CARDS[exhibition.slug] ?? [];

  return (
    <motion.main
      className="relative z-10 mx-auto max-w-[90rem] px-6 pb-24 pt-32 sm:px-10 md:px-14 lg:px-20 lg:pb-32 lg:pt-36"
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      variants={container}
    >
      {/* ---- 页面标题 ---- */}
      <ParallaxLayer
        parallaxX={parallaxX}
        parallaxY={parallaxY}
        layer="content"
      >
        <motion.header variants={fadeUp} className="max-w-3xl">
          <p className="font-sans text-[0.65rem] font-light uppercase tracking-[0.28em] text-white/30">
            Gallery {exhibition.number}
          </p>
          <h1 className="mt-6 font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-normal leading-[1.05] tracking-[-0.03em] text-white/93">
            {exhibition.title}
          </h1>
          <p className="mt-6 font-sans text-[clamp(1rem,2vw,1.2rem)] font-light leading-relaxed tracking-[0.02em] text-museum-subtitle">
            {exhibition.pageSubtitle}
          </p>
        </motion.header>
      </ParallaxLayer>

      {/* ---- 可视化区域 ---- */}
      <motion.section variants={fadeUp} className="mt-16 sm:mt-20 md:mt-24">
        <div
          className="exhibition-card exhibition-card-futuristic relative min-h-[min(52vh,28rem)] overflow-hidden rounded-sm border p-1 sm:min-h-[min(58vh,32rem)]"
          style={
            {
              "--neon": exhibition.neon,
              "--edge-glow": `rgba(${exhibition.neon},0.4)`,
            } as Record<string, string>
          }
        >
          <ExhibitionAmbientCanvas exhibition={exhibition} />
          <div className="relative z-10 flex min-h-[min(50vh,26rem)] flex-col items-center justify-center px-4 py-12 text-center sm:min-h-[min(56vh,30rem)] sm:px-8 sm:py-16">
            <p className="font-sans text-[0.65rem] font-light uppercase tracking-[0.24em] text-white/35">
              Interactive Installation
            </p>

            {/* ---- 交互卡片（点击即联动 3D 场景） ---- */}
            <div className="mt-8 max-w-5xl w-full">
              <div
                className={`grid gap-4 sm:gap-6 ${
                  cards.length === 4
                    ? "grid-cols-2 md:grid-cols-4"
                    : "grid-cols-1 sm:grid-cols-3"
                }`}
              >
                {cards.map((card) => {
                  const isActive =
                    card.group != null
                      ? activeGroup === card.group
                      : focusParam === card.param;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => handleCardClick(card)}
                      className={`
                        group rounded-xl border p-5 sm:p-6 text-left cursor-pointer
                        transition-all duration-500
                        ${
                          isActive
                            ? "border-white/25 bg-white/[0.1] scale-[1.02]"
                            : "border-white/8 bg-white/[0.03] hover:border-white/18 hover:bg-white/[0.07] hover:scale-[1.01]"
                        }
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20
                      `}
                    >
                      <h3
                        className={`text-base sm:text-lg font-semibold transition-colors duration-300 ${
                          isActive ? "text-white" : "text-white/80 group-hover:text-white"
                        }`}
                      >
                        {card.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/50 group-hover:text-white/65 transition-colors duration-300">
                        {card.desc}
                      </p>
                      {isActive && (
                        <span className="inline-block mt-3 text-[0.6rem] font-light uppercase tracking-[0.2em] text-white/35">
                          ● Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ---- 3D 可视化组件渲染 ---- */}
            <div className="mt-10 w-full">
              {exhibition.slug === "hidden-connections" && (
                <NetworkGraph
                  highlightGroup={activeGroup}
                  onGroupChange={(g) => setActiveGroup(g)}
                  onNodeSelect={(node) => {
                    if (node.group) setActiveGroup(node.group);
                  }}
                />
              )}
              {exhibition.slug === "random-worlds" && (
                <RandomWorldsParticles
                  focusParam={focusParam}
                  paramValue={paramValue}
                />
              )}
              {exhibition.slug === "patterns-in-chaos" && (
                <PatternsInChaos activeShape={activeShape} />
              )}
              {exhibition.slug === "ai-curator" && <AICurator />}
            </div>
          </div>
        </div>
      </motion.section>

      {/* ---- Curator Notes ---- */}
      <motion.section
        id="curator-notes"
        variants={fadeUp}
        className="mt-20 sm:mt-24 md:mt-28"
      >
        <div className="max-w-2xl">
          <p className="font-sans text-[0.65rem] font-light uppercase tracking-[0.28em] text-white/30">
            Curator Notes
          </p>
          <div className="mt-8 border-l border-white/[0.12] pl-8 sm:pl-10">
            <p className="font-serif text-[clamp(1rem,1.8vw,1.125rem)] font-normal leading-[1.85] tracking-[0.01em] text-museum-manifesto">
              {exhibition.curatorNotes}
            </p>
          </div>
        </div>
      </motion.section>

      {/* ---- 页脚 ---- */}
      <motion.footer
        variants={fadeUp}
        className="mt-20 flex flex-wrap items-center justify-between gap-6 border-t border-white/[0.06] pt-10 sm:mt-24"
      >
        <a
          href="/#collection"
          className="font-sans text-[0.7rem] font-light tracking-[0.16em] text-white/40 transition-colors hover:text-white/70"
        >
          ← Return to Collection
        </a>
        <span className="font-sans text-[0.65rem] font-light tracking-[0.14em] text-white/25">
          AI Museum of Data
        </span>
      </motion.footer>

      {/* ---- 展品详情弹窗 ---- */}
      <ExhibitDetailModal
        isOpen={isOpen}
        onClose={closeModal}
        title={exhibitData?.title ?? ""}
        subtitle={exhibitData?.subtitle}
        description={exhibitData?.description ?? ""}
        metrics={modalMetrics}
        neon={exhibition.neon}
        exhibitNumber={exhibition.number}
      />
    </motion.main>
  );
}
