"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGhostShards, EXHIBITION_CONFIG } from "@/context/GhostShardContext";
import { CINEMATIC_EASE } from "@/lib/motion";

// ============ 组件 ============

export default function ShardNotification() {
  const { capturedShards, lastCaptured, clearLastCaptured, isAllCaptured } =
    useGhostShards();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!lastCaptured) return;
    setVisible(true);

    const duration = isAllCaptured ? 5000 : 3200;
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => clearLastCaptured(), 400);
    }, duration);

    return () => clearTimeout(timer);
  }, [lastCaptured, clearLastCaptured, isAllCaptured]);

  const count = capturedShards.length;
  const cfg = lastCaptured ? EXHIBITION_CONFIG[lastCaptured] : null;

  return (
    <AnimatePresence>
      {visible && lastCaptured && cfg && (
        <motion.div
          className="fixed top-8 left-1/2 z-[200] pointer-events-none select-none"
          style={{ transform: "translateX(-50%)" }}
          initial={{ opacity: 0, y: -36, scale: 0.9 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 0.5, ease: CINEMATIC_EASE },
          }}
          exit={{
            opacity: 0,
            y: -20,
            scale: 0.94,
            transition: { duration: 0.3, ease: CINEMATIC_EASE },
          }}
        >
          <div
            className="
              flex items-center gap-4
              px-6 py-4 rounded-xl
              border
              bg-[#0a0a12]/92
              backdrop-blur-2xl [-webkit-backdrop-filter:blur(40px)]
              shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_0_48px_-16px_rgba(0,0,0,0.5),0_16px_32px_-12px_rgba(0,0,0,0.6)]
            "
            style={{
              borderColor: `${cfg.color}33`,
              boxShadow: `0 0 0 1px ${cfg.color}11, 0 0 60px -20px ${cfg.color}33, 0 16px 32px -12px rgba(0,0,0,0.6)`,
            }}
          >
            {/* 左侧 emoji */}
            <motion.div
              className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{
                background: `${cfg.color}15`,
                border: `1px solid ${cfg.color}30`,
              }}
              animate={{ rotate: [0, -8, 8, -4, 0] }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {cfg.emoji}
            </motion.div>

            {/* 文字 */}
            <div>
              {isAllCaptured ? (
                <p className="font-sans text-[0.8rem] font-medium tracking-[0.04em] text-yellow-200">
                  ⬡ 全部碎片已集齐！
                  <span className="ml-2 text-yellow-300/60 text-[0.7rem] font-light">
                    金色图腾已觉醒
                  </span>
                </p>
              ) : (
                <p
                  className="font-sans text-[0.75rem] font-medium tracking-[0.04em]"
                  style={{ color: cfg.color }}
                >
                  {cfg.emoji} 捕获数据碎片
                  <span className="ml-2 tabular-nums text-white/60">
                    {count} / {Object.keys(EXHIBITION_CONFIG).length}
                  </span>
                </p>
              )}
              <p className="mt-0.5 font-sans text-[0.6rem] font-light tracking-[0.08em] text-white/30">
                {cfg.name} · Gallery{" "}
                {Object.keys(EXHIBITION_CONFIG).indexOf(lastCaptured) + 1}
              </p>
            </div>

            {/* 进度圆点 */}
            <div className="flex items-center gap-1.5 ml-1">
              {Object.keys(EXHIBITION_CONFIG).map((slug, i) => {
                const c = EXHIBITION_CONFIG[slug];
                const captured = capturedShards.includes(slug);
                return (
                  <motion.div
                    key={slug}
                    className="rounded-full"
                    style={{
                      width: 8,
                      height: 8,
                      background: captured ? c.color : "rgba(255,255,255,0.08)",
                      boxShadow: captured
                        ? `0 0 10px ${c.color}99`
                        : "none",
                    }}
                    animate={
                      captured && slug === lastCaptured
                        ? { scale: [1, 1.6, 1] }
                        : {}
                    }
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                  />
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
