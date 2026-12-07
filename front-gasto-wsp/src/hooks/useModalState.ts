import { useState } from "react";

export const useModalState = <T,>() => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<T | null>(null);

  return {
    isOpen,
    selected,
    openCreate: () => {
      setSelected(null);
      setIsOpen(true);
    },
    openEdit: (item: T) => {
      setSelected(item);
      setIsOpen(true);
    },
    close: () => setIsOpen(false),
  };
};
