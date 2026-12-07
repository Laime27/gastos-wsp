import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export const useUrlFilters = <K extends string>(keys: readonly K[]) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const values = useMemo(
    () =>
      Object.fromEntries(keys.map((key) => [key, searchParams.get(key) ?? ""])) as Record<K, string>,
    [keys, searchParams],
  );

  const setValues = useCallback(
    (changes: Partial<Record<K, string>>) =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          Object.entries(changes).forEach(([key, value]) => {
            if (value) next.set(key, value as string);
            else next.delete(key);
          });
          next.delete("page");
          return next;
        },
        { replace: true },
      ),
    [setSearchParams],
  );

  const setValue = useCallback(
    (key: K, value: string) => setValues({ [key]: value } as Partial<Record<K, string>>),
    [setValues],
  );

  const clear = useCallback(
    () => setValues(Object.fromEntries(keys.map((key) => [key, ""])) as Partial<Record<K, string>>),
    [keys, setValues],
  );

  const hasActive = keys.some((key) => values[key] !== "");

  return { values, setValue, setValues, clear, hasActive };
};
