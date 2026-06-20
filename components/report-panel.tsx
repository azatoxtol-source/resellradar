"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import Link from "next/link";
import {
  BadgeEuro,
  Camera,
  Check,
  CheckCircle2,
  CircleX,
  ClipboardList,
  Copy,
  CopyCheck,
  Gauge,
  Lightbulb,
  ListChecks,
  MessageSquareText,
  Ruler,
  SearchCheck,
  Shirt,
  Sparkles,
  Tag,
  TriangleAlert
} from "lucide-react";
import { coerceAnalysisReport } from "@/lib/report-utils";
import type { AnalysisReport, FinalVerdict, StoredAnalysis, VerdictDecision } from "@/lib/types";

type ReportPanelProps = {
  analysis: StoredAnalysis;
};

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

const verdictLabels: Array<[keyof Omit<FinalVerdict, "summary">, string]> = [
  ["keepPrice", "Garder le prix"],
  ["lowerPrice", "Baisser le prix"],
  ["improveTitle", "Améliorer le titre"],
  ["retakePhotos", "Refaire les photos"],
  ["addMeasurements", "Ajouter mesures"]
];

export function ReportPanel({ analysis }: ReportPanelProps) {
  const report = coerceAnalysisReport(analysis.report, {
    currentPrice: analysis.currentPrice,
    itemName: analysis.itemName,
    category: analysis.category
  });
  const fullReport = formatFullReport(analysis, report);

  return (
    <article className="space-y-4" data-testid="report-panel">
      <div className="overflow-hidden rounded-lg border border-ink bg-ink text-white shadow-soft">
        <div className="grid gap-5 p-5 lg:grid-cols-[1fr_auto] lg:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-normal text-amber">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Rapport vendeur
              </span>
              <span className="rounded-lg bg-mint px-3 py-1.5 text-xs font-bold uppercase tracking-normal text-moss">
                Prêt pour Vinted
              </span>
            </div>
            <p className="mt-4 text-sm font-semibold text-white/62">{analysis.category}</p>
            <h3 className="mt-1 text-2xl font-semibold leading-tight sm:text-3xl">
              {analysis.itemName}
            </h3>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-white/74">
              {report.finalVerdict.summary}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[auto_1fr] lg:grid-cols-1">
            <div className="grid h-24 w-24 place-items-center rounded-lg bg-white text-ink">
              <div className="text-center">
                <Gauge className="mx-auto h-5 w-5" aria-hidden="true" />
                <p className="mt-1 text-3xl font-semibold">{report.globalScore}</p>
                <p className="text-xs font-semibold text-ink/54">sur 10</p>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1" data-testid="copy-actions">
              <CopyButton
                testId="copy-title"
                label="Copier le titre"
                value={report.optimizedTitle}
              />
              <CopyButton
                testId="copy-description"
                label="Copier la description"
                value={report.optimizedDescription}
              />
              <CopyButton testId="copy-report" label="Copier tout le rapport" value={fullReport} />
              <Link
                href={`/beta?analysis=${analysis.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/16"
              >
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                Donner mon avis
              </Link>
            </div>
          </div>
        </div>
      </div>

      <section className="rounded-lg border border-line bg-paper p-4">
        <SectionTitle icon={BadgeEuro} label="Prix et stratégie de vente" tone="moss" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <PriceMetric label="Prix actuel" value={`${report.price.currentPrice} EUR`} />
          <PriceMetric
            label="Fourchette concurrents"
            value={`${report.price.competitiveRange.min}-${report.price.competitiveRange.max} EUR`}
          />
          <PriceMetric label="Vendre vite" value={`${report.price.fastSalePrice} EUR`} />
          <PriceMetric label="Maximiser marge" value={`${report.price.marginPrice} EUR`} />
        </div>
        <div className="mt-4 rounded-lg border border-line bg-white p-4">
          <p className="text-sm font-semibold text-ink">Décision prix</p>
          <p className="mt-2 text-sm leading-6 text-ink/72">{report.price.analysis}</p>
          <p className="mt-3 text-xs leading-5 text-ink/54">
            {report.price.competitiveRange.rationale}
          </p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.82fr_1.18fr]">
        <div className="rounded-lg border border-line bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <SectionTitle icon={Tag} label="Titre Vinted optimisé" tone="coral" />
            <CopyButton compact testId="copy-title-inline" label="Copier" value={report.optimizedTitle} />
          </div>
          <p
            className="mt-4 rounded-lg bg-paper p-3 text-lg font-semibold leading-7 text-ink"
            data-testid="optimized-title"
          >
            {report.optimizedTitle}
          </p>
          <p className="mt-3 text-xs leading-5 text-ink/54">
            Mots-clés prioritaires au début : type d&apos;article, marque, matière, coupe,
            taille, style.
          </p>
        </div>

        <div className="rounded-lg border border-line bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <SectionTitle icon={CopyCheck} label="Description prête à copier" tone="moss" />
            <CopyButton
              compact
              testId="copy-description-inline"
              label="Copier"
              value={report.optimizedDescription}
            />
          </div>
          <p
            className="mt-4 whitespace-pre-line rounded-lg bg-paper p-3 text-sm leading-6 text-ink/76"
            data-testid="optimized-description"
          >
            {report.optimizedDescription}
          </p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-line bg-white p-4">
          <SectionTitle icon={TriangleAlert} label="Ce qui freine la vente" tone="coral" />
          <ul className="mt-3 space-y-2">
            {report.weaknesses.map((weakness, index) => (
              <li key={`${weakness}-${index}`} className="flex gap-2 text-sm leading-6 text-ink/70">
                <CircleX className="mt-1 h-4 w-4 shrink-0 text-coral" aria-hidden="true" />
                <span>{weakness}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-line bg-white p-4">
          <SectionTitle icon={SearchCheck} label="Lecture des concurrents fournis" tone="moss" />
          <p className="mt-3 text-sm leading-6 text-ink/72">{report.competitorAnalysis.summary}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <SignalList title="Signaux prix" items={report.competitorAnalysis.priceSignals} />
            <SignalList title="Écarts à combler" items={report.competitorAnalysis.positioningGaps} />
          </div>
          <SignalList
            title="Infos utilisées"
            items={report.competitorAnalysis.userProvidedSignals}
            className="mt-3"
          />
        </div>
      </section>

      <section className="rounded-lg border border-line bg-white p-4">
        <SectionTitle icon={Camera} label="Photos à ajouter pour vendre plus vite" tone="moss" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <AdviceCard icon={Shirt} title="Photo portée" text={report.photoAdvice.wornPhoto} />
          <AdviceCard icon={Tag} title="Étiquette" text={report.photoAdvice.labelPhoto} />
          <AdviceCard icon={TriangleAlert} title="Défauts" text={report.photoAdvice.flawsPhoto} />
          <AdviceCard icon={Lightbulb} title="Matière" text={report.photoAdvice.materialPhoto} />
          <AdviceCard icon={Ruler} title="Coupe" text={report.photoAdvice.fitPhoto} />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-lg border border-line bg-white p-4">
          <SectionTitle icon={ListChecks} label="Plan d’action en 5 étapes" tone="moss" />
          <ol className="mt-4 space-y-3">
            {report.actionPlan.slice(0, 5).map((step, index) => (
              <li
                key={`${step}-${index}`}
                className="grid grid-cols-[2rem_1fr] gap-3 text-sm leading-6 text-ink/72"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-mint text-sm font-bold text-moss">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-lg border border-line bg-white p-4">
          <SectionTitle icon={ClipboardList} label="Verdict final" tone="coral" />
          <div className="mt-4 space-y-3">
            {verdictLabels.map(([key, label]) => (
              <VerdictRow key={key} label={label} decision={report.finalVerdict[key]} />
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}

function CopyButton({
  label,
  value,
  testId,
  compact = false
}: {
  label: string;
  value: string;
  testId: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await copyText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      data-testid={testId}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition ${
        compact
          ? "border border-line bg-white px-3 py-2 text-xs text-ink hover:border-ink/30"
          : "bg-white px-3 py-2 text-sm text-ink hover:bg-mint"
      }`}
      aria-label={label}
    >
      {copied ? (
        <Check className="h-4 w-4 text-moss" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4" aria-hidden="true" />
      )}
      {copied ? "Copié" : label}
    </button>
  );
}

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function SectionTitle({
  icon: Icon,
  label,
  tone
}: {
  icon: IconType;
  label: string;
  tone: "moss" | "coral";
}) {
  return (
    <div
      className={`flex items-center gap-2 text-sm font-semibold ${
        tone === "moss" ? "text-moss" : "text-coral"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </div>
  );
}

function PriceMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-white p-3">
      <p className="text-xs font-semibold uppercase tracking-normal text-ink/50">{label}</p>
      <p className="mt-2 text-xl font-semibold text-ink">{value}</p>
    </div>
  );
}

function SignalList({
  title,
  items,
  className = ""
}: {
  title: string;
  items: string[];
  className?: string;
}) {
  return (
    <div className={`rounded-lg bg-paper p-3 ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-normal text-ink/50">{title}</p>
      <ul className="mt-2 space-y-2">
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="text-sm leading-5 text-ink/68">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function AdviceCard({ icon: Icon, title, text }: { icon: IconType; title: string; text: string }) {
  return (
    <div className="rounded-lg border border-line bg-paper p-3">
      <Icon className="h-4 w-4 text-moss" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
      <p className="mt-2 text-sm leading-5 text-ink/66">{text}</p>
    </div>
  );
}

function VerdictRow({ label, decision }: { label: string; decision: VerdictDecision }) {
  return (
    <div className="rounded-lg border border-line bg-paper p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{label}</p>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${
            decision.recommended ? "bg-coral/12 text-coral" : "bg-mint text-moss"
          }`}
        >
          {decision.recommended ? (
            <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {decision.recommended ? "À faire" : "OK"}
        </span>
      </div>
      <p className="mt-2 text-sm leading-5 text-ink/66">{decision.reason}</p>
    </div>
  );
}

function formatFullReport(analysis: StoredAnalysis, report: AnalysisReport) {
  const verdictLines = verdictLabels
    .map(([key, label]) => {
      const decision = report.finalVerdict[key];
      return `- ${label} : ${decision.recommended ? "À faire" : "OK"} — ${decision.reason}`;
    })
    .join("\n");

  return [
    `RAPPORT RESELLRADAR - ${analysis.itemName}`,
    "",
    `Score global : ${report.globalScore}/10`,
    cleanVerdictSummary(report.finalVerdict.summary),
    "",
    "PRIX",
    `Prix actuel : ${report.price.currentPrice} EUR`,
    `Fourchette concurrentielle estimée : ${report.price.competitiveRange.min}-${report.price.competitiveRange.max} EUR`,
    `Prix conseillé pour vendre vite : ${report.price.fastSalePrice} EUR`,
    `Prix conseillé pour maximiser la marge : ${report.price.marginPrice} EUR`,
    report.price.analysis,
    "",
    "TITRE VINTED À COPIER",
    report.optimizedTitle,
    "",
    "DESCRIPTION VINTED À COPIER",
    report.optimizedDescription,
    "",
    "POINTS FAIBLES",
    formatList(report.weaknesses),
    "",
    "CONCURRENTS FOURNIS",
    report.competitorAnalysis.summary,
    formatList(report.competitorAnalysis.priceSignals),
    formatList(report.competitorAnalysis.positioningGaps),
    "",
    "PHOTOS À AJOUTER",
    `- Photo portée : ${report.photoAdvice.wornPhoto}`,
    `- Étiquette : ${report.photoAdvice.labelPhoto}`,
    `- Défauts : ${report.photoAdvice.flawsPhoto}`,
    `- Matière : ${report.photoAdvice.materialPhoto}`,
    `- Coupe : ${report.photoAdvice.fitPhoto}`,
    "",
    "PLAN D'ACTION",
    report.actionPlan.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    "",
    "VERDICT FINAL",
    verdictLines
  ].join("\n");
}

function formatList(items: string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

function cleanVerdictSummary(summary: string) {
  return summary.trim().toLowerCase().startsWith("verdict")
    ? summary.trim()
    : `Verdict : ${summary.trim()}`;
}
