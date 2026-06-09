"use client";

import { useCallback, useState } from "react";

/**
 * 管理展品详情弹窗的开关状态。
 *
 * 使用方式：
 * ```tsx
 * const { isOpen, exhibitData, openModal, closeModal } = useExhibitModal();
 *
 * // 在 3D 场景的 onClick 中调用 openModal：
 * <mesh onClick={() => openModal({ title: "xxx", description: "xxx" })} />
 *
 * // 在页面中渲染弹窗：
 * <ExhibitDetailModal isOpen={isOpen} onClose={closeModal} {...exhibitData} />
 * ```
 */
export function useExhibitModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [exhibitData, setExhibitData] = useState<{
    title: string;
    subtitle?: string;
    description: string;
  } | null>(null);

  const openModal = useCallback(
    (data: { title: string; subtitle?: string; description: string }) => {
      setExhibitData(data);
      setIsOpen(true);
    },
    [],
  );

  const closeModal = useCallback(() => {
    setIsOpen(false);
    // 延迟清空数据，等退出动画播完再释放
    setTimeout(() => setExhibitData(null), 400);
  }, []);

  return {
    isOpen,
    exhibitData,
    openModal,
    closeModal,
  } as const;
}
