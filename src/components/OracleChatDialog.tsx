"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CINEMATIC_EASE } from "@/lib/motion";

// ============ 类型 ============

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
};

type OracleChatDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

// ============ 初始欢迎消息 ============

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "_我在数据深渊中凝视已久。向我提问吧，访客。_  \n我是这座博物馆的虚拟馆长——「数据先知」。关于 AI 的历史、大数据的哲学、人类与机器的未来，我皆可作答。",
};

// ============ 动画变体 ============

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const panelVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: CINEMATIC_EASE },
  },
  exit: {
    opacity: 0,
    y: 16,
    scale: 0.96,
    transition: { duration: 0.25, ease: CINEMATIC_EASE },
  },
};

// ============ 三点加载动画 ============

function ThinkingDots() {
  return (
    <span className="inline-flex items-center gap-0.5 ml-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="inline-block w-1 h-1 rounded-full bg-cyan-400/70"
          animate={{ opacity: [0.25, 1, 0.25] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  );
}

// ============ 主组件 ============

export default function OracleChatDialog({
  isOpen,
  onClose,
}: OracleChatDialogProps) {
  const reduceMotion = useReducedMotion();
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 自动滚动到底部
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Escape 关闭
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // 打开时聚焦输入框
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 350);
    }
  }, [isOpen]);

  // ---- 发送消息 & 流式接收 SSE ----
  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const aiMsg: Message = {
      id: `ai-${Date.now()}`,
      role: "assistant",
      content: "",
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput("");
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            ...messages.filter((m) => m.id !== "welcome"),
            userMsg,
          ].map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error ?? "Unknown error");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // 解析 SSE 行
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? ""; // 最后一行可能不完整

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (last && last.isStreaming) {
                  next[next.length - 1] = {
                    ...last,
                    content: last.content + delta,
                  };
                }
                return next;
              });
            }
          } catch {
            // 跳过无法解析的行
          }
        }
      }

      // 流式完成
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last && last.isStreaming) {
          next[next.length - 1] = { ...last, isStreaming: false };
        }
        return next;
      });
    } catch (e) {
      // 错误处理：更新 AI 消息为错误提示
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last && last.isStreaming) {
          next[next.length - 1] = {
            ...last,
            content:
              "_数据流中断...请稍后再试。也许是某个比特在深渊里迷了路。_",
            isStreaming: false,
          };
        }
        return next;
      });
    } finally {
      setIsStreaming(false);
    }
  }, [input, isStreaming, messages]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[90] pointer-events-none"
          role="dialog"
          aria-modal="true"
          aria-label="与数据先知对话"
        >
          {/* 遮罩（仅聊天面板打开时显示） */}
          <motion.div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm pointer-events-auto"
            variants={overlayVariants}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            exit="exit"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* 聊天面板容器 — 右下角定位 */}
          <div className="absolute right-6 bottom-[220px] pointer-events-auto">
            <motion.div
              className="
                w-[380px] max-w-[calc(100vw-3rem)] h-[520px] max-h-[60vh]
                flex flex-col
                rounded-2xl
                border border-white/[0.10]
                bg-[#0a0a12]/90
                backdrop-blur-2xl [-webkit-backdrop-filter:blur(40px)]
                shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset,0_0_0_1px_rgba(0,229,255,0.08),0_24px_48px_-16px_rgba(0,0,0,0.8)]
                overflow-hidden
              "
              variants={reduceMotion ? undefined : panelVariants}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              exit="exit"
            >
              {/* ---- Header ---- */}
              <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                  {/* 迷你能量球图标 */}
                  <div
                    className="w-7 h-7 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle at 35% 35%, rgba(0,229,255,0.7), rgba(124,58,237,0.4) 60%, rgba(0,0,0,0.3) 100%)",
                      boxShadow: "0 0 10px rgba(0,229,255,0.3)",
                    }}
                  />
                  <div>
                    <p className="font-sans text-[0.7rem] font-medium tracking-[0.08em] text-white/85">
                      数据先知
                    </p>
                    <p className="font-sans text-[0.55rem] font-light tracking-[0.14em] text-white/28">
                      Oracle of Data
                    </p>
                  </div>
                </div>

                {/* 关闭按钮 */}
                <button
                  type="button"
                  onClick={onClose}
                  className="
                    flex items-center justify-center w-7 h-7 rounded-full
                    border border-white/[0.06] bg-white/[0.03]
                    text-white/35 transition-all duration-300
                    hover:border-white/[0.18] hover:bg-white/[0.08] hover:text-white/75
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-white/15
                  "
                  aria-label="关闭对话"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 14 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  >
                    <path d="M1 1l12 12M13 1L1 13" />
                  </svg>
                </button>
              </div>

              {/* ---- Messages ---- */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`
                        max-w-[85%] px-4 py-2.5 rounded-xl text-sm leading-relaxed
                        ${
                          msg.role === "user"
                            ? "bg-white/[0.08] text-white/85 rounded-br-md"
                            : "bg-cyan-500/[0.06] border border-cyan-500/[0.12] text-white/80 rounded-bl-md"
                        }
                      `}
                    >
                      <p className="font-sans text-[0.8rem] font-light leading-[1.65] tracking-[0.01em] whitespace-pre-wrap">
                        {msg.content}
                        {msg.isStreaming && (
                          <span className="inline-block w-[0.5em] h-[1em] bg-cyan-400/80 ml-0.5 animate-pulse align-text-bottom" />
                        )}
                      </p>
                      {msg.isStreaming && !msg.content && (
                        <p className="font-sans text-[0.72rem] font-light text-white/35 italic">
                          Oracle 正在凝视数据深渊
                          <ThinkingDots />
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* ---- Input ---- */}
              <div className="shrink-0 px-4 py-3 border-t border-white/[0.05]">
                <div className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="向先知提问..."
                    disabled={isStreaming}
                    className="
                      flex-1
                      px-4 py-2.5
                      rounded-xl
                      text-sm font-sans font-light
                      bg-white/[0.04]
                      border border-white/[0.08]
                      text-white/80
                      placeholder:text-white/20
                      outline-none
                      transition-all duration-300
                      focus:border-cyan-500/35 focus:bg-white/[0.06]
                      disabled:opacity-40 disabled:cursor-not-allowed
                    "
                  />
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={!input.trim() || isStreaming}
                    className="
                      shrink-0 w-10 h-10 rounded-xl
                      flex items-center justify-center
                      bg-cyan-500/15 border border-cyan-500/25
                      text-cyan-400/80
                      transition-all duration-300
                      hover:bg-cyan-500/25 hover:border-cyan-500/40 hover:text-cyan-300
                      disabled:opacity-25 disabled:cursor-not-allowed
                      focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/20
                    "
                    aria-label="发送消息"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 2L11 13" />
                      <path d="M22 2L15 22L11 13L2 9L22 2Z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* ---- 底部霓虹线 ---- */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px w-2/3 pointer-events-none bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent" />
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
