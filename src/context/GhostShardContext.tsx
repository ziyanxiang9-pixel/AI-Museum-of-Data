"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// ============ 类型 ============

export type GhostShardContextValue = {
  /** 已捕获的碎片 slug 列表 */
  capturedShards: string[];
  /** 捕获一个碎片（去重） */
  captureShard: (slug: string) => void;
  /** 是否已集齐全部 4 个碎片 */
  isAllCaptured: boolean;
  /** 最近一次捕获的 slug（用于触发通知） */
  lastCaptured: string | null;
  /** 清除 lastCaptured（通知关闭后调用） */
  clearLastCaptured: () => void;
  /** 获取展厅对应颜色 */
  getExhibitionColor: (slug: string) => string;
  /** 获取展厅名称 */
  getExhibitionName: (slug: string) => string;
  /** 获取展厅 emoji */
  getExhibitionEmoji: (slug: string) => string;
  /** 重置游戏进度 */
  resetGame: () => void;
};

// ============ 展厅配置 ============

export const EXHIBITION_CONFIG: Record<
  string,
  { name: string; color: string; emoji: string }
> = {
  "hidden-connections": {
    name: "Hidden Connections",
    color: "#00e5ff",
    emoji: "🔮",
  },
  "random-worlds": {
    name: "Random Worlds",
    color: "#22c55e",
    emoji: "🌌",
  },
  "patterns-in-chaos": {
    name: "Patterns in Chaos",
    color: "#a78bfa",
    emoji: "✨",
  },
  "ai-curator": {
    name: "AI Curator",
    color: "#ec4899",
    emoji: "💎",
  },
};

const ALL_SHARDS = Object.keys(EXHIBITION_CONFIG);
const STORAGE_KEY = "ai-museum-ghost-shards";

// ============ Context ============

const GhostShardContext = createContext<GhostShardContextValue | null>(null);

// ============ Provider ============

export function GhostShardProvider({ children }: { children: ReactNode }) {
  // 始终保持 SSR 安全：初始化时不用 localStorage，避免 hydration 不匹配
  const [capturedShards, setCapturedShards] = useState<string[]>([]);
  const [lastCaptured, setLastCaptured] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // 客户端挂载后从 localStorage 恢复状态
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((s) => ALL_SHARDS.includes(s));
          if (valid.length > 0) setCapturedShards(valid);
        }
      }
    } catch {
      /* ignore corrupt data */
    }
    setHydrated(true);
  }, []);

  // 持久化到 localStorage（仅在 hydration 完成后）
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(capturedShards));
    } catch {
      /* ignore quota errors */
    }
  }, [capturedShards, hydrated]);

  const captureShard = useCallback((slug: string) => {
    setCapturedShards((prev) => {
      if (prev.includes(slug)) return prev;
      return [...prev, slug];
    });
    setLastCaptured(slug);
  }, []);

  const clearLastCaptured = useCallback(() => {
    setLastCaptured(null);
  }, []);

  const resetGame = useCallback(() => {
    setCapturedShards([]);
    setLastCaptured(null);
  }, []);

  const isAllCaptured = capturedShards.length >= ALL_SHARDS.length;

  const getExhibitionColor = useCallback(
    (slug: string) => EXHIBITION_CONFIG[slug]?.color ?? "#ff2244",
    [],
  );

  const getExhibitionName = useCallback(
    (slug: string) => EXHIBITION_CONFIG[slug]?.name ?? slug,
    [],
  );

  const getExhibitionEmoji = useCallback(
    (slug: string) => EXHIBITION_CONFIG[slug]?.emoji ?? "❓",
    [],
  );

  const value = useMemo<GhostShardContextValue>(
    () => ({
      capturedShards,
      captureShard,
      isAllCaptured,
      lastCaptured,
      clearLastCaptured,
      getExhibitionColor,
      getExhibitionName,
      getExhibitionEmoji,
      resetGame,
    }),
    [
      capturedShards,
      captureShard,
      isAllCaptured,
      lastCaptured,
      clearLastCaptured,
      getExhibitionColor,
      getExhibitionName,
      getExhibitionEmoji,
      resetGame,
    ],
  );

  return (
    <GhostShardContext.Provider value={value}>
      {children}
    </GhostShardContext.Provider>
  );
}

// ============ Hook ============

export function useGhostShards() {
  const ctx = useContext(GhostShardContext);
  if (!ctx) {
    throw new Error(
      "useGhostShards must be used within <GhostShardProvider>",
    );
  }
  return ctx;
}
