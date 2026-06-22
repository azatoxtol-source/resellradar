import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Clock3,
  Crown,
  Gauge
} from "lucide-react";
import { NewAnalysisLink } from "@/components/new-analysis-link";
import { getRecommendedPrice, getReportScore } from "@/lib/report-utils";
import type { StoredAnalysis, UsageState } from "@/lib/types";

type DashboardOverviewProps = {
  analyses: StoredAnalysis[];
  usage: UsageState;
};

export function DashboardOverview({ analyses, usage }: DashboardOverviewProps) {
  const averageScore = analyses.length
    ? (
        analyses.reduce((sum, analysis) => sum + getReportScore(analysis.report), 0) /
        analyses.length
      ).toFixed(1)
    : "0.0";
  const recentAnalyses = analyses.slice(0, 6);

  const stats = [
    {
      label: "Plan",
      value: usage.plan === "pro" ? "Pro" : "Gratuit",
      detail: `${usage.analysisCount}/${usage.planLimit} opportunités ce mois-ci`,
      icon: Crown
    },
    {
      label: "Ce mois-ci",
      value: String(usage.analysisCount),
      detail: `${usage.remainingAnalyses} analyse${usage.remainingAnalyses === 1 ? "" : "s"} restante${usage.remainingAnalyses === 1 ? "" : "s"}`,
      icon: BarChart3
    },
    {
      label: "Score moyen",
      value: `${averageScore}/10`,
      detail: analyses.length ? "Calculé sur ton historique" : "En attente d’opportunités",
      icon: Gauge
    }
  ];

  return (
    <div className="space-y-5">
      <section className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-line bg-white p-5 shadow-soft">
            <stat.icon className="h-5 w-5 text-moss" aria-hidden="true" />
            <p className="mt-4 text-sm font-semibold text-ink/60">{stat.label}</p>
            <p className="mt-1 text-3xl font-semibold text-ink">{stat.value}</p>
            <p className="mt-2 text-sm text-ink/62">{stat.detail}</p>
          </div>
        ))}
      </section>

      {usage.isLimitReached ? (
        <section className="rounded-lg border border-coral/30 bg-coral/10 p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-semibold text-coral">Quota mensuel atteint</p>
              <h2 className="mt-1 text-2xl font-semibold text-ink">
                Tes rapports restent disponibles.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/66">
                {usage.plan === "free"
                  ? "Le plan Pro permettra de passer de 3 à 30 opportunités analysées par mois."
                  : "Ton quota Pro sera remis à zéro au début du mois prochain."}
              </p>
            </div>
            <Link
              href="/pricing"
              className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss"
            >
              {usage.plan === "free" ? "Découvrir Pro" : "Voir mon offre"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      ) : null}

      <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-moss">
            <Clock3 className="h-4 w-4" aria-hidden="true" />
            Pipeline personnel
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-ink">Dernières opportunités</h2>
        </div>

        <div className="mt-5 overflow-hidden rounded-lg border border-line">
          {recentAnalyses.length ? (
            <div className="divide-y divide-line">
              {recentAnalyses.map((analysis) => (
                <div
                  key={analysis.id}
                  className="grid gap-3 bg-paper p-4 md:grid-cols-[0.8fr_1.35fr_0.55fr_0.7fr_auto] md:items-center"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-normal text-ink/48">
                      {formatDate(analysis.createdAt)}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-ink">
                      <BriefcaseBusiness className="h-4 w-4 text-moss" aria-hidden="true" />
                      {analysis.serviceType ?? "Ancien rapport"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{analysis.prospectName}</p>
                    <p className="mt-1 text-sm text-ink/62">
                      {analysis.userProfession ?? "Opportunité commerciale"}
                    </p>
                  </div>
                  <div className="inline-flex w-fit items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-moss">
                    <Gauge className="h-4 w-4" aria-hidden="true" />
                    {getReportScore(analysis.report)}/10
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-normal text-ink/48">
                      Prix recommandé
                    </p>
                    <p className="mt-1 font-semibold text-ink">
                      {formatMoney(getRecommendedPrice(analysis))}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/history?analysis=${analysis.id}`}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:border-moss hover:text-moss"
                  >
                    Rouvrir
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-paper p-5">
              <BriefcaseBusiness className="h-5 w-5 text-moss" aria-hidden="true" />
              <p className="mt-3 font-semibold text-ink">Aucune opportunité pour le moment</p>
              <p className="mt-2 text-sm leading-6 text-ink/62">
                Analyse une demande client pour commencer ton historique commercial.
              </p>
              <NewAnalysisLink
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss"
              >
                Nouvelle opportunité
              </NewAnalysisLink>
            </div>
          )}
        </div>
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
