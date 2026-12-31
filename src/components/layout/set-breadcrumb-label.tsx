"use client";

import { useEffect } from "react";
import { useBreadcrumbLabel } from "@/components/layout/breadcrumb-context";

export function SetBreadcrumbLabel({ label }: { label: string }) {
  const { setCurrentLabel } = useBreadcrumbLabel();

  useEffect(() => {
    setCurrentLabel(label);
    return () => setCurrentLabel(undefined);
  }, [label, setCurrentLabel]);

  return null;
}
