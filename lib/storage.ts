"use client";

import { demoAnalyses } from "@/lib/demo-data";
import { coerceAnalysisReport } from "@/lib/report-utils";
import type { StoredAnalysis } from "@/lib/types";

const storageKey = "resellradar_analyses";

export function readStoredAnalyses(): StoredAnalysis[] {
  if (typeof window === "undefined") {
    return demoAnalyses;
  }

  const raw = localStorage.getItem(storageKey);
  if (!raw) {
    return demoAnalyses;
  }

  try {
    const parsed = JSON.parse(raw) as StoredAnalysis[];
    const normalized = parsed.map((analysis) => ({
      ...analysis,
      report: coerceAnalysisReport(analysis.report, {
        currentPrice: analysis.currentPrice,
        itemName: analysis.itemName,
        category: analysis.category
      })
    }));

    return [...normalized, ...demoAnalyses].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return demoAnalyses;
  }
}

export function addStoredAnalysis(analysis: StoredAnalysis) {
  const current = readStoredAnalyses().filter((item) => !item.id.startsWith("demo-"));
  const next = [analysis, ...current].slice(0, 30);
  localStorage.setItem(storageKey, JSON.stringify(next));
}
