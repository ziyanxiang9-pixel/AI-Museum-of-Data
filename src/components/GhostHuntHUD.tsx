"use client";

import { useGhostShards, EXHIBITION_CONFIG } from "@/context/GhostShardContext";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const ALL_SLUGS = Object.keys(EXHIBITION_CONFIG);

/**
 * 幽灵猎手 HUD —— 显示全局收集进度
 * 固定在页面右上角
 */
export default function GhostHuntHUD() {
  const { capturedShards, isAllCaptured, resetGame } = useGhostShards();
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    if (isAllCaptured) {
      const t = setTimeout(() => setShowReset(true), 2000);
      return () => clearTimeout(t);
    }
    setShowReset(false);
  }, [isAllCaptured]);

  const count = capturedShards.length;
  const total = ALL_SLUGS.length;

  if (count === 0) return null;

  return (
    <div className="fixed top-24 right-6 z-[150] pointer-events-none select-none">
      <div
        className="
          flex items-center gap-3
          px-4 py-2.5 rounded-xl
          border border-white/[0.08]
          bg-[#0a0a12]/80
          backdrop-blur-xl [-webkit-backdrop-filter:blur(24px)]
          shadow-[0_0_32px_-12px_rgba(0,229,255,0.12)]
        "
      >
        {/* 图标区 */}
        <div className="flex items-center gap-1">
          {ALL_SLUGS.map((slug) => {
            const cfg = EXHIBITION_CONFIG[slug];
            const captured = capturedShards.includes(slug);
            return (
              <motion.span
                key={slug}
                className="text-base leading-none"
                animate={
                  captured
                    ? { scale: [1, 1.4, 1], transition: { duration: 0.5 } }
                    : { opacity: 0.3, scale: 1 }
                }
                style={{ filter: captured ? "grayscale(0)" : "grayscale(1)" }}
              >
                {cfg?.emoji ?? "❓"}
              </motion.span>
            );
          })}
        </div>

        {/* 计数 */}
        <span
          className={`font-mono text-[0.7rem] tabular-nums tracking-[0.06em] ${
            isAllCaptured ? "text-yellow-300" : "text-white/50"
          }`}
        >
          {count}/{total}
        </span>

        {/* 集齐后的奖励提示 */}
        <AnimatePresence>
          {isAllCaptured && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="text-[0.6rem] text-yellow-300/80 tracking-[0.08em] font-light"
            >
              ⬡ COMPLETE
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* 重置按钮（集齐后出现） */}
      <AnimatePresence>
        {showReset && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onClick={resetGame}
            className="
              pointer-events-auto
              mt-2 ml-auto block
              px-3 py-1 rounded-lg
              text-[0.6rem] font-light tracking-[0.08em]
              text-white/40 hover:text-white/70
              border border-white/[0.06] hover:border-white/[0.15]
              bg-white/[0.03] hover:bg-white/[0.06]
              transition-all duration-300
            "
          >
            Reset Hunt ↺
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
