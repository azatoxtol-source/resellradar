"use client";

import { demoAnalyses } from "@/lib/demo-data";
import { normalizeStoredAnalysis } from "@/lib/report-utils";
import type { StoredAnalysis } from "@/lib/types";

const storageKey = "offrepilot_analyses";
const legacyStorageKey = ["resell", "radar", "_analyses"].join("");

export function readStoredAnalyses(): StoredAnalysis[] {
  if (typeof window === "undefined") {
    return demoAnalyses;
  }

  const values = [
    ...readStorageArray(storageKey),
    ...readStorageArray(legacyStorageKey)
  ];
  const normalized = values
    .map(normalizeStoredAnalysis)
    .filter((analysis): analysis is StoredAnalysis => analysis !== null);
  const unique = new Map(normalized.map((analysis) => [analysis.id, analysis]));

  return [...unique.values(), ...demoAnalyses]
    .filter(
      (analysis, index, items) =>
        items.findIndex((item) => item.id === analysis.id) === index
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export function addStoredAnalysis(analysis: StoredAnalysis) {
  const current = readStoredAnalyses().filter((item) => !item.id.startsWith("demo-"));
  const next = [analysis, ...current].slice(0, 30);
  localStorage.setItem(storageKey, JSON.stringify(next));
}

function readStorageArray(key: string): unknown[] {
  const raw = localStorage.getItem(key);
  if (!raw) {
    return [];
  }

  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
