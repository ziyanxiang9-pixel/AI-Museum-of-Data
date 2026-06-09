"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CINEMATIC_EASE } from "@/lib/motion";

// ============ 类型定义 ============

/** 数据技术指标项 */
export type MetricItem = {
  label: string;
  value: number; // 0–100
  description?: string;
};

/** 展品详情弹窗的 Props */
export type ExhibitDetailModalProps = {
  isOpen: boolean;
  onClose: () => void;
  /** 展品 / 展厅大标题 */
  title: string;
  /** 副标题（可选） */
  subtitle?: string;
  /** 深度科普文字（~200 字） */
  description: string;
  /** 数据技术指标列表 */
  metrics?: MetricItem[];
  /** 霓虹色（RGB 字符串，如 "100, 165, 230"） */
  neon?: string;
  /** 展品编号 */
  exhibitNumber?: string;
};

// ============ 四段深度科普文字（每个展厅约 200 字） ============

export const EXHIBIT_DESCRIPTIONS: Record<string, string> = {
  "hidden-connections": `人工智能的核心能力之一，是从海量数据中发现人类肉眼难以察觉的隐藏关联。神经网络正是模拟生物神经元连接的计算模型：输入层接收原始数据，中间若干隐藏层逐步提取抽象特征，输出层给出最终判断。每一层神经元之间的连接权重，通过反向传播算法不断调整——这个过程与人类大脑通过经验重塑突触连接的方式惊人地相似。早在 1958 年，弗兰克·罗森布拉特就发明了感知机，一种单层神经网络，能够学习简单的二分类任务。但直到 2006 年 Geoffrey Hinton 提出深度置信网络，多层神经网络的训练瓶颈才被真正突破。此后，图神经网络（GNN）的诞生更让 AI 直接对关系网络建模成为可能：社交网络中的影响力传播路径、蛋白质分子内部的相互作用、知识图谱里的因果链条——这些隐藏的连接，都在图计算的视角下逐渐显形。`,

  "random-worlds": `2014 年，Ian Goodfellow 在一家酒吧与朋友争论时灵光一闪，提出了生成对抗网络（GAN）的核心思想：让两个神经网络互相博弈——一个负责生成假数据，另一个负责辨别真伪，两者在对抗中共同进化。这套机制催生了无数令人惊叹的应用：从生成以假乱真的人脸照片，到创作从未存在过的艺术作品。随后，扩散模型（Diffusion Models）在 2020 年代异军突起——它从随机噪声出发，逐步"去噪"还原出清晰的图像，过程类似一位雕塑家从混沌的石料中雕琢出形体。Stable Diffusion 和 DALL·E 正是基于这一原理。这些生成模型的共同哲学是：随机性并非无序，而是一种创造性的源动力。蒙特卡洛方法同样印证了这一点——通过大量随机采样逼近复杂问题的精确解，从核物理模拟到金融风险定价，随机世界中蕴藏着深刻的秩序。`,

  "patterns-in-chaos": `"一只蝴蝶在巴西扇动翅膀，可能在德克萨斯引起一场龙卷风"——这是混沌理论中最著名的隐喻，由气象学家爱德华·洛伦兹在 1963 年提出。当时他正在用计算机模拟天气变化，偶然发现：初始条件的极其微小的差异，会在迭代中被指数级放大，最终导致完全不同的结果。这就是"蝴蝶效应"的由来。洛伦兹吸引子——一个形似蝴蝶翅膀的三维轨迹——成为了混沌科学的视觉图腾。混沌理论揭示了一个深刻真理：确定性系统可以产生不可预测的行为。分形几何则进一步展现了混沌中的秩序——曼德勃罗集合中无限自相似的边界、自然界中蕨类叶片与海岸线的递归结构，都回应着同一个主题：局部包含整体的信息。在 AI 领域，混沌理论启发了循环神经网络（RNN）和长短期记忆网络（LSTM），让机器能够对具有混沌特性的时间序列——如股票走势、天气变化——进行建模与预测。`,

  "ai-curator": `推荐系统是 AI"策展"意识的最直接体现。1994 年，明尼苏达大学的 GroupLens 研究组发布了第一个自动化协同过滤系统，用于向 Usenet 新闻组用户推荐文章。这个不起眼的起点，日后演化成了驱动 Netflix、YouTube、TikTok 等平台的核心引擎。协同过滤的核心直觉朴素而有效：如果用户 A 和用户 B 在过去有相似的品味，那么 A 喜欢的东西 B 大概率也会喜欢。然而，这种算法也有内在的风险——"过滤气泡"（Filter Bubble）效应使人们被困在由算法构建的信息茧房中，只看到自己已经认同的观点。更先进的策展 AI 开始引入多样性指标和探索-利用平衡策略：在推荐熟悉内容的同时，有意识地向用户展示陌生的、具有挑战性的内容。2016 年，Google DeepMind 的 AlphaGo 不仅战胜了人类围棋冠军，更重要的是它下出了人类从未见过的"创造性"棋步——这一刻，AI 从一个被动的"推荐者"，开始向主动的"创作者"转变。`,
};

// ============ 默认指标数据 ============

export const EXHIBIT_METRICS: Record<string, MetricItem[]> = {
  "hidden-connections": [
    { label: "连接密度", value: 78, description: "网络中实际连接与可能连接之比" },
    { label: "中心性指数", value: 92, description: "关键节点在网络中的影响力" },
    { label: "聚类系数", value: 65, description: "节点的邻居之间也互为邻居的概率" },
    { label: "平均路径长度", value: 53, description: "任意两节点之间的平均最短距离" },
  ],
  "random-worlds": [
    { label: "熵值", value: 88, description: "系统随机性的度量" },
    { label: "方差", value: 72, description: "数据分布的离散程度" },
    { label: "采样效率", value: 81, description: "随机采样逼近真实分布的速度" },
    { label: "收敛速度", value: 67, description: "模型损失函数趋于稳定的迭代次数" },
  ],
  "patterns-in-chaos": [
    { label: "李雅普诺夫指数", value: 94, description: "衡量系统对初始条件的敏感度" },
    { label: "分形维度", value: 76, description: "几何体填充空间的程度" },
    { label: "复杂度", value: 85, description: "系统行为的不可压缩性" },
    { label: "可预测性", value: 41, description: "长期预测的有效概率" },
  ],
  "ai-curator": [
    { label: "推荐精度", value: 89, description: "Top-N 推荐与实际偏好的匹配率" },
    { label: "覆盖率", value: 73, description: "被推荐的独立内容占总内容比例" },
    { label: "新颖度", value: 68, description: "推荐内容与用户历史偏好的差异度" },
    { label: "多样性", value: 77, description: "推荐列表内各项目之间的不相似度" },
  ],
};

// ============ 动效变体 ============

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.45, ease: CINEMATIC_EASE } },
  exit: { opacity: 0, transition: { duration: 0.3, ease: CINEMATIC_EASE } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 48, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.65, ease: CINEMATIC_EASE, delay: 0.08 },
  },
  exit: {
    opacity: 0,
    y: 32,
    scale: 0.96,
    transition: { duration: 0.35, ease: CINEMATIC_EASE },
  },
};

// ============ 进度条子组件 ============

function MetricBar({ metric, neon }: { metric: MetricItem; neon?: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="font-sans text-[0.7rem] font-light uppercase tracking-[0.16em] text-white/60">
          {metric.label}
        </span>
        <span className="font-sans text-[0.7rem] font-light tabular-nums text-white/50">
          {metric.value}%
        </span>
      </div>
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: neon
              ? `linear-gradient(90deg, rgba(${neon},0.55), rgba(${neon},0.9))`
              : "linear-gradient(90deg, rgba(255,255,255,0.35), rgba(255,255,255,0.7))",
          }}
          initial={{ width: 0 }}
          animate={{ width: `${metric.value}%` }}
          transition={{ duration: 1.2, ease: CINEMATIC_EASE, delay: 0.3 }}
        />
      </div>
      {metric.description && (
        <p className="font-sans text-[0.65rem] font-light text-white/30 leading-relaxed">
          {metric.description}
        </p>
      )}
    </div>
  );
}

// ============ 主组件 ============

export function ExhibitDetailModal({
  isOpen,
  onClose,
  title,
  subtitle,
  description,
  metrics,
  neon,
  exhibitNumber,
}: ExhibitDetailModalProps) {
  const reduceMotion = useReducedMotion();
  const overlayRef = useRef<HTMLDivElement>(null);

  // 按 Escape 键关闭
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // 弹窗打开时禁止页面滚动
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exhibit-modal-title"
        >
          {/* ---- 背景遮罩 ---- */}
          <motion.div
            ref={overlayRef}
            className="
              absolute inset-0
              bg-black/65
              backdrop-blur-md
              [-webkit-backdrop-filter:blur(16px)]
            "
            variants={overlayVariants}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            exit="exit"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* ---- 悬浮卡片 ---- */}
          <motion.div
            className="
              relative z-10
              w-full max-w-[42rem] max-h-[85dvh] overflow-y-auto
              rounded-2xl
              border border-white/[0.12]
              bg-white/[0.04]
              backdrop-blur-2xl [-webkit-backdrop-filter:blur(40px)]
              shadow-[0_1px_0_0_rgba(255,255,255,0.1)_inset,0_0_0_1px_rgba(255,255,255,0.04),0_32px_64px_-24px_rgba(0,0,0,0.75)]
              px-8 py-10 sm:px-10 sm:py-12
            "
            style={
              neon
                ? ({
                    "--modal-neon": neon,
                    borderColor: `rgba(${neon},0.24)`,
                    boxShadow: `
                      0 1px 0 0 rgba(255,255,255,0.12) inset,
                      0 0 0 1px rgba(${neon},0.1),
                      0 0 48px -16px rgba(${neon},0.2),
                      0 32px 64px -24px rgba(0,0,0,0.75)
                    `,
                  } as React.CSSProperties)
                : undefined
            }
            variants={reduceMotion ? undefined : cardVariants}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
          >
            {/* ---- 展品编号 ---- */}
            {exhibitNumber && (
              <p className="font-sans text-[0.6rem] font-light uppercase tracking-[0.28em] text-white/25 mb-3">
                Exhibit {exhibitNumber}
              </p>
            )}

            {/* ---- 大标题 ---- */}
            <h2
              id="exhibit-modal-title"
              className="font-serif text-[clamp(1.6rem,3vw,2.4rem)] font-normal leading-[1.1] tracking-[-0.02em] text-white/93"
            >
              {title}
            </h2>

            {/* ---- 副标题 ---- */}
            {subtitle && (
              <p className="mt-3 font-sans text-[clamp(0.9rem,1.5vw,1rem)] font-light leading-relaxed text-white/55">
                {subtitle}
              </p>
            )}

            {/* ---- 科普正文 ---- */}
            <div className="mt-8">
              <p className="font-sans text-[clamp(0.875rem,1.3vw,0.95rem)] font-light leading-[1.85] tracking-[0.01em] text-white/75">
                {description}
              </p>
            </div>

            {/* ---- 数据技术指标 ---- */}
            {metrics && metrics.length > 0 && (
              <div className="mt-10 space-y-5">
                <p className="font-sans text-[0.6rem] font-light uppercase tracking-[0.24em] text-white/25 mb-5">
                  Data Metrics
                </p>
                {metrics.map((m) => (
                  <MetricBar key={m.label} metric={m} neon={neon} />
                ))}
              </div>
            )}

            {/* ---- 关闭按钮 ---- */}
            <button
              type="button"
              onClick={onClose}
              className="
                absolute top-4 right-4 sm:top-5 sm:right-5
                flex items-center justify-center
                w-8 h-8 rounded-full
                border border-white/[0.08]
                bg-white/[0.04]
                backdrop-blur
                text-white/40
                transition-all duration-300
                hover:border-white/[0.2]
                hover:bg-white/[0.1]
                hover:text-white/80
                focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20
              "
              aria-label="关闭弹窗"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              >
                <path d="M1 1l12 12M13 1L1 13" />
              </svg>
            </button>

            {/* ---- 底部光晕装饰 ---- */}
            <div
              className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px w-3/4 pointer-events-none"
              style={{
                background: neon
                  ? `linear-gradient(90deg, transparent, rgba(${neon},0.35), transparent)`
                  : "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)",
              }}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
