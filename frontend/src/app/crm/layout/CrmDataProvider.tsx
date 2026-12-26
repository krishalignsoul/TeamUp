"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { INITIAL_PIPELINE_STAGES } from "@/content/crm/Dashboard/dashboard";

/** Demo data and settings shared by every CRM page. Everything resets on refresh. */
function useCrmDataState() {
  const [darkMode, setDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [period, setPeriod] = useState<"month" | "quarter">("month");
  const [stages, setStages] = useState(INITIAL_PIPELINE_STAGES);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const addDeal = (name: string, stageId: string) => {
    setStages((prev) =>
      prev.map((stage) =>
        stage.id === stageId
          ? { ...stage, dealsCount: stage.dealsCount + 1, percent: Math.min(96, stage.percent + 5) }
          : stage,
      ),
    );
    setToast(`Added "${name}" to pipeline.`);
  };

  return {
    darkMode, setDarkMode,
    searchQuery, setSearchQuery,
    period, setPeriod,
    stages, addDeal,
    toast, notify: setToast,
  };
}

const CrmDataContext = createContext<ReturnType<typeof useCrmDataState> | null>(null);

export default function CrmDataProvider({ children }: { children: React.ReactNode }) {
  const value = useCrmDataState();
  return <CrmDataContext.Provider value={value}>{children}</CrmDataContext.Provider>;
}

export function useCrmData() {
  const value = useContext(CrmDataContext);
  if (!value) throw new Error("useCrmData must be used inside CrmDataProvider.");
  return value;
}
