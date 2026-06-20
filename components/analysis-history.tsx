"use client";

import { useEffect, useMemo, useState } from "react";
import { BadgeEuro, Clock3, Gauge, Search } from "lucide-react";
import { NewAnalysisLink } from "@/components/new-analysis-link";
import { ReportPanel } from "@/components/report-panel";
import { getRecommendedPrice, getReportScore } from "@/lib/report-utils";
import { readStoredAnalyses } from "@/lib/storage";
import type { StoredAnalysis, UsageState } from "@/lib/types";

type AnalysisHistoryProps = {
  initialAnalyses: StoredAnalysis[];
  initialSelectedId?: string;
  usage: UsageState;
};

export function AnalysisHistory({
  initialAnalyses,
  initialSelectedId,
  usage
}: AnalysisHistoryProps) {
  const [analyses, setAnalyses] = useState(initialAnalyses);
  const [selectedId, setSelectedId] = useState(() =>
    initialAnalyses.some((analysis) => analysis.id === initialSelectedId)
      ? initialSelectedId ?? ""
      : initialAnalyses[0]?.id ?? ""
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!usage.isDemoMode) {
      return;
    }

    const localAnalyses = readStoredAnalyses();
    setAnalyses(localAnalyses);
    setSelectedId((current) =>
      localAnalyses.some((analysis) => analysis.id === current)
        ? current
        : localAnalyses[0]?.id ?? ""
    );
  }, [usage.isDemoMode]);

  const filtered = useMemo(
    () =>
      analyses.filter((analysis) => {
        const haystack = [
          analysis.itemName,
          analysis.itemType,
          analysis.brand,
          analysis.sizeLabel,
          analysis.itemCondition,
          analysis.category
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(query.toLowerCase());
      }),
    [analyses, query]
  );
  const selected = filtered.find((analysis) => analysis.id === selectedId) ?? filtered[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[0.78fr_1.22fr]">
      <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-moss">Historique</p>
            <h2 className="mt-1 text-2xl font-semibold text-ink">Analyses enregistrées</h2>
          </div>
          <Clock3 className="h-5 w-5 text-ink/44" aria-hidden="true" />
        </div>

        <label className="mt-5 flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-3">
          <Search className="h-4 w-4 text-ink/42" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full bg-transparent text-sm outline-none"
            placeholder="Chercher un article, une marque, une taille"
          />
        </label>

        <div className="mt-5 space-y-3">
          {filtered.map((analysis) => (
            <button
              key={analysis.id}
              type="button"
              onClick={() => setSelectedId(analysis.id)}
              className={`w-full rounded-lg border p-4 text-left transition ${
                selected?.id === analysis.id
                  ? "border-moss bg-mint"
                  : "border-line bg-paper hover:border-ink/24"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-normal text-ink/48">
                    {formatDate(analysis.createdAt)}
                  </p>
                  <p className="mt-1 truncate font-semibold text-ink">{analysis.itemName}</p>
                  <p className="mt-1 text-sm text-ink/62">
                    {[analysis.itemType, analysis.brand, analysis.sizeLabel]
                      .filter(Boolean)
                      .join(" · ") || analysis.category}
                  </p>
                </div>
                <span className="rounded-lg bg-white px-2 py-1 text-sm font-semibold text-moss">
                  {getReportScore(analysis.report)}/10
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="inline-flex items-center gap-2 rounded-lg bg-white px-2 py-1 font-semibold text-ink">
                  <BadgeEuro className="h-4 w-4 text-coral" aria-hidden="true" />
                  {formatMoney(getRecommendedPrice(analysis))}
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg bg-white px-2 py-1 font-semibold text-ink/70">
                  <Gauge className="h-4 w-4 text-moss" aria-hidden="true" />
                  Rouvrir le rapport
                </span>
              </div>
            </button>
          ))}
        </div>

        <NewAnalysisLink
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss"
        >
          Créer une nouvelle analyse
        </NewAnalysisLink>
      </section>

      <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
        {selected ? (
          <ReportPanel analysis={selected} />
        ) : (
          <div className="rounded-lg border border-line bg-paper p-5">
            <p className="font-semibold text-ink">Aucune analyse trouvée</p>
            <p className="mt-2 text-sm leading-6 text-ink/62">
              Crée une première analyse pour alimenter cet espace.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  }).format(value);
}
