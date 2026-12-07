import { useState } from "react";

export const useConfirmTarget = <T,>(onConfirm: (target: T) => Promise<unknown>) => {
  const [target, setTarget] = useState<T | null>(null);
  const [isPending, setIsPending] = useState(false);

  const confirm = async () => {
    if (!target) return;
    setIsPending(true);
    try {
      await onConfirm(target);
      setTarget(null);
    } catch {
      return;
    } finally {
      setIsPending(false);
    }
  };

  return {
    target,
    isOpen: target !== null,
    isPending,
    ask: (value: T) => setTarget(value),
    cancel: () => setTarget(null),
    confirm,
  };
};
