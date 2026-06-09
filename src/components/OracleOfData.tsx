"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import OracleChatDialog from "@/components/OracleChatDialog";

// 3D 能量球需要禁用 SSR（依赖 WebGL）
const AICuratorBall = dynamic(
  () => import("@/components/AICuratorBall").then((mod) => mod.default),
  { ssr: false },
);

/**
 * 「数据先知」全站常驻 AI 导览员
 * - 右下角 3D 能量球（入口按钮）
 * - 点击弹出聊天面板
 */
export default function OracleOfData() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  const openChat = useCallback(() => setIsChatOpen(true), []);
  const closeChat = useCallback(() => setIsChatOpen(false), []);

  return (
    <>
      <AICuratorBall onClick={openChat} isChatOpen={isChatOpen} />
      <OracleChatDialog isOpen={isChatOpen} onClose={closeChat} />
    </>
  );
}
