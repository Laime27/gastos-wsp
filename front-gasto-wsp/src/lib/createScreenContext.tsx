import { createContext, useContext, type ReactNode } from "react";

export const createScreenContext = <T,>(useValue: () => T, name: string) => {
  const Context = createContext<T | null>(null);

  const Provider = ({ children }: { children: ReactNode }) => (
    <Context.Provider value={useValue()}>{children}</Context.Provider>
  );

  const useScreenContext = () => {
    const value = useContext(Context);
    if (!value) throw new Error(`use${name}Context debe usarse dentro de ${name}Provider`);
    return value;
  };

  return [Provider, useScreenContext] as const;
};
