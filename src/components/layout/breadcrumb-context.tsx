"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type BreadcrumbContextValue = {
  currentLabel?: string;
  setCurrentLabel: (label?: string) => void;
};

const BreadcrumbContext = createContext<BreadcrumbContextValue>({
  setCurrentLabel: () => undefined,
});

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [currentLabel, setCurrentLabel] = useState<string | undefined>();
  const value = useMemo(
    () => ({ currentLabel, setCurrentLabel }),
    [currentLabel],
  );
  return (
    <BreadcrumbContext.Provider value={value}>{children}</BreadcrumbContext.Provider>
  );
}

export function useBreadcrumbLabel() {
  return useContext(BreadcrumbContext);
}
