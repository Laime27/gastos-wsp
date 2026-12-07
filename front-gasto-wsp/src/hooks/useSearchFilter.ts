import { useState } from "react";
import { useDebouncedCallback } from "./useDebouncedCallback";

export const useSearchFilter = (initialValue: string, onChange: (value: string) => void) => {
  const [search, setSearchValue] = useState(initialValue);
  const debounced = useDebouncedCallback((value: string) => onChange(value.trim()));

  return {
    search,
    setSearch: (value: string) => {
      setSearchValue(value);
      debounced.run(value);
    },
    reset: () => {
      debounced.cancel();
      setSearchValue("");
    },
  };
};
