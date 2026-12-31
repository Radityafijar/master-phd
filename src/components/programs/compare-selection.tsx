"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";

type CompareSelectionValue = {
  selectedIds: string[];
  toggle: (programId: string) => void;
};

const CompareSelectionContext = createContext<CompareSelectionValue | null>(null);

export function CompareSelectionProvider({
  initialIds,
  children,
}: {
  initialIds: string[];
  children: ReactNode;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedIds, setSelectedIds] = useState(initialIds);

  const value = useMemo<CompareSelectionValue>(
    () => ({
      selectedIds,
      toggle: (programId: string) => {
        const exists = selectedIds.includes(programId);
        if (!exists && selectedIds.length >= 4) {
          return;
        }
        const next = exists
          ? selectedIds.filter((id) => id !== programId)
          : [...selectedIds, programId];
        setSelectedIds(next);
        const params = new URLSearchParams(searchParams.toString());
        if (next.length > 0) {
          params.set("compare", next.join(","));
        } else {
          params.delete("compare");
        }
        router.replace(`/programs?${params.toString()}`);
      },
    }),
    [router, searchParams, selectedIds],
  );

  return (
    <CompareSelectionContext.Provider value={value}>
      {children}
    </CompareSelectionContext.Provider>
  );
}

export function useCompareSelection() {
  const context = useContext(CompareSelectionContext);
  if (!context) {
    throw new Error("useCompareSelection must be used within CompareSelectionProvider");
  }
  return context;
}
