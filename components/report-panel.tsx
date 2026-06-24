"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import Link from "next/link";
import {
  BadgeEuro,
  Check,
  CircleAlert,
  ClipboardCheck,
  Copy,
  FileCheck2,
  Gauge,
  Lightbulb,
  ListChecks,
  MessageSquareReply,
  MessageSquareText,
  Scale,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp
} from "lucide-react";
import { coerceOfferAnalysisReport } from "@/lib/report-utils";
import type {
  ObjectionResponse,
  OfferAnalysisReport,
  OpportunityFinalVerdict,
  StoredAnalysis
} from "@/lib/types";

type ReportPanelProps = {
  analysis: StoredAnalysis;
};

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

const verdictLabels: Record<OpportunityFinalVerdict["status"], string> = {
  send: "Envoyer la proposition",
  raise_price: "Revoir le prix à la hausse",
  reduce_scope: "Réduire le périmètre",
  clarify: "Clarifier avant envoi",
  negotiate: "Négocier le périmètre",
  follow_up: "Relancer le prospect"
};

export function ReportPanel({ analysis }: ReportPanelProps) {
  const report = coerceOfferAnalysisReport(analysis.report, {
    proposedPrice: analysis.proposedPrice,
    prospectName: analysis.prospectName
  });
  const fullReport = formatFullReport(analysis, report);
  const isLegacy = analysis.reportVersion === "resell_v1";

  return (
    <article className="min-w-0 space-y-4" data-testid="report-panel">
      <div className="overflow-hidden rounded-lg border border-white/15 bg-panelStrong text-white shadow-metal">
        <div className="grid gap-5 p-5 lg:grid-cols-[1fr_auto] lg:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs font-bold uppercase tracking-normal text-chrome">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Rapport commercial
              </span>
              <span className="rounded-lg border border-moss/25 bg-mint px-3 py-1.5 text-xs font-bold uppercase tracking-normal text-moss">
                {isLegacy ? "Ancien format conservé" : "Prêt à utiliser"}
              </span>
            </div>
            <p className="mt-4 text-sm font-semibold text-white/62">
              {analysis.serviceType ?? "Opportunité commerciale"}
            </p>
            <h3 className="mt-1 text-2xl font-semibold leading-tight sm:text-3xl">
              {analysis.prospectName}
            </h3>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-white/74">
              {report.finalVerdict.summary}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[auto_1fr] lg:grid-cols-1">
            <div className="grid h-24 w-24 place-items-center rounded-lg bg-chrome text-void shadow-soft">
              <div className="text-center">
                <Gauge className="mx-auto h-5 w-5" aria-hidden="true" />
                <p className="mt-1 text-3xl font-semibold">{report.opportunityScore}</p>
                <p className="text-xs font-semibold text-void/55">sur 10</p>
              </div>
            </div>
            <div className="grid gap-2" data-testid="copy-actions">
              <CopyButton
                testId="copy-proposal"
                label="Copier la proposition"
                value={report.improvedProposal}
              />
              <CopyButton
                testId="copy-client-reply"
                label="Copier la réponse client"
                value={report.clientReply}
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

      <section className="workspace-section p-4">
        <SectionTitle icon={BadgeEuro} label="Prix et marge de manœuvre" tone="moss" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <PriceMetric label="Prix envisagé" value={formatMoney(report.priceAnalysis.proposedPrice)} />
          <PriceMetric label="Minimum conseillé" value={formatMoney(report.priceAnalysis.minimumPrice)} />
          <PriceMetric
            label="Prix recommandé"
            value={formatMoney(report.priceAnalysis.recommendedPrice)}
            emphasized
          />
          <PriceMetric label="Prix ambitieux" value={formatMoney(report.priceAnalysis.ambitiousPrice)} />
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-lg border border-white/10 bg-void/60 p-4">
            <p className="text-sm font-semibold text-ink">Analyse du prix</p>
            <p className="mt-2 text-sm leading-6 text-white/72">
              {report.priceAnalysis.analysis}
            </p>
            <p className="mt-3 text-sm font-semibold text-moss">
              {report.priceAnalysis.negotiationRoom}
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-void/60 p-4">
            <p className="text-sm font-semibold text-ink">Repères calculés</p>
            <dl className="mt-3 space-y-3 text-sm">
              <MetricRow
                label="Taux implicite"
                value={
                  report.priceAnalysis.implicitHourlyRate === null
                    ? "Non calculable"
                    : `${formatMoney(report.priceAnalysis.implicitHourlyRate)}/h`
                }
              />
              <MetricRow
                label="Coûts déclarés"
                value={formatMoney(report.priceAnalysis.estimatedCosts)}
              />
            </dl>
          </div>
        </div>
        <div className="mt-3 rounded-lg border border-white/10 bg-void/60 p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase text-muted">
            <Lightbulb className="h-4 w-4 text-coral" aria-hidden="true" />
            Hypothèses utilisées
          </p>
          <ul className="mt-3 grid gap-2 md:grid-cols-2">
            {report.priceAnalysis.assumptions.map((assumption) => (
              <li key={assumption} className="text-sm leading-5 text-muted">
                {assumption}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="workspace-section p-4">
        <SectionTitle icon={ClipboardCheck} label="Diagnostic de la proposition" tone="coral" />
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <DiagnosticList
            title="Points solides"
            items={report.quoteDiagnostic.strengths}
            icon={FileCheck2}
            tone="moss"
          />
          <DiagnosticList
            title="À renforcer"
            items={report.quoteDiagnostic.weaknesses}
            icon={CircleAlert}
            tone="coral"
          />
          <DiagnosticList
            title="Risques de périmètre"
            items={report.quoteDiagnostic.scopeRisks}
            icon={ShieldAlert}
            tone="coral"
          />
          <DiagnosticList
            title="Informations manquantes"
            items={report.quoteDiagnostic.missingInformation}
            icon={Lightbulb}
            tone="moss"
          />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="workspace-section p-4">
          <div className="flex items-start justify-between gap-3">
            <SectionTitle icon={FileCheck2} label="Proposition commerciale améliorée" tone="moss" />
            <CopyButton
              compact
              testId="copy-proposal-inline"
              label="Copier"
              value={report.improvedProposal}
            />
          </div>
          <div
            className="workspace-document mt-4 whitespace-pre-line p-4 text-sm leading-6"
            data-testid="improved-proposal"
          >
            {report.improvedProposal}
          </div>
        </div>

        <div className="workspace-section p-4">
          <div className="flex items-start justify-between gap-3">
            <SectionTitle icon={MessageSquareReply} label="Réponse client prête à envoyer" tone="coral" />
            <CopyButton
              compact
              testId="copy-client-reply-inline"
              label="Copier"
              value={report.clientReply}
            />
          </div>
          <div
            className="workspace-document mt-4 whitespace-pre-line p-4 text-sm leading-6"
            data-testid="client-reply"
          >
            {report.clientReply}
          </div>
        </div>
      </section>

      <section className="workspace-section p-4">
        <SectionTitle icon={Scale} label="Réponses aux objections" tone="moss" />
        {report.objectionResponses.length ? (
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {report.objectionResponses.map((objection) => (
              <ObjectionCard key={objection.objection} objection={objection} />
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-lg border border-white/8 bg-void/65 p-4 text-sm leading-6 text-muted">
            Les réponses aux objections n’étaient pas disponibles dans ce rapport historique.
          </p>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="workspace-section p-4">
          <SectionTitle icon={ListChecks} label="Plan d’action en 5 étapes" tone="moss" />
          <ol className="mt-4 space-y-3">
            {report.actionPlan.slice(0, 5).map((step, index) => (
              <li
                key={`${step}-${index}`}
                className="grid grid-cols-[2rem_1fr] gap-3 text-sm leading-6 text-white/72"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-mint text-sm font-bold text-moss">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-lg border border-coral/35 bg-coral/[0.08] p-4 shadow-soft">
          <SectionTitle icon={Target} label="Verdict final" tone="coral" />
          <p className="mt-4 text-xs font-bold uppercase text-coral">
            {verdictLabels[report.finalVerdict.status]}
          </p>
          <h4 className="mt-2 text-2xl font-semibold text-ink">
            {report.finalVerdict.headline}
          </h4>
          <p className="mt-3 text-sm leading-6 text-white/72">
            {report.finalVerdict.summary}
          </p>
          <div className="mt-4 rounded-lg border border-white/10 bg-void/60 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-moss">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
              Prochain mouvement
            </p>
            <p className="mt-2 text-sm leading-6 text-white/70">
              {report.finalVerdict.nextMove}
            </p>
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
          ? "border border-white/12 bg-white/[0.045] px-3 py-2 text-xs text-white hover:border-white/30 hover:bg-white/[0.08]"
          : "bg-chrome px-3 py-2 text-sm text-void hover:bg-white"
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

function PriceMetric({
  label,
  value,
  emphasized = false
}: {
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 ${
        emphasized
          ? "border-moss/45 bg-mint shadow-soft"
          : "border-white/10 bg-void/60"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-normal text-muted">{label}</p>
      <p className="mt-2 text-xl font-semibold text-ink">{value}</p>
    </div>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-2 last:border-0 last:pb-0">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  );
}

function DiagnosticList({
  title,
  items,
  icon: Icon,
  tone
}: {
  title: string;
  items: string[];
  icon: IconType;
  tone: "moss" | "coral";
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-void/60 p-4">
      <p
        className={`flex items-center gap-2 text-sm font-semibold ${
          tone === "moss" ? "text-moss" : "text-coral"
        }`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
        {title}
      </p>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="text-sm leading-5 text-white/68">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ObjectionCard({ objection }: { objection: ObjectionResponse }) {
  return (
    <div className="rounded-lg border border-white/10 bg-void/60 p-4">
      <p className="font-semibold text-ink">« {objection.objection} »</p>
      <p className="mt-3 text-sm leading-6 text-white/68">{objection.response}</p>
    </div>
  );
}

function formatFullReport(analysis: StoredAnalysis, report: OfferAnalysisReport) {
  return [
    `RAPPORT OFFREPILOT — ${analysis.prospectName}`,
    "",
    `Score de l’opportunité : ${report.opportunityScore}/10`,
    `Confiance : ${report.confidence.level} — ${report.confidence.reason}`,
    "",
    "ANALYSE DU PRIX",
    `Prix envisagé : ${formatMoney(report.priceAnalysis.proposedPrice)}`,
    `Prix minimum conseillé : ${formatMoney(report.priceAnalysis.minimumPrice)}`,
    `Prix recommandé : ${formatMoney(report.priceAnalysis.recommendedPrice)}`,
    `Prix ambitieux : ${formatMoney(report.priceAnalysis.ambitiousPrice)}`,
    report.priceAnalysis.analysis,
    `Marge de négociation : ${report.priceAnalysis.negotiationRoom}`,
    "",
    "DIAGNOSTIC DU DEVIS",
    "Points solides",
    formatList(report.quoteDiagnostic.strengths),
    "À renforcer",
    formatList(report.quoteDiagnostic.weaknesses),
    "Risques de périmètre",
    formatList(report.quoteDiagnostic.scopeRisks),
    "Informations manquantes",
    formatList(report.quoteDiagnostic.missingInformation),
    "",
    "PROPOSITION COMMERCIALE",
    report.improvedProposal,
    "",
    "RÉPONSE CLIENT",
    report.clientReply,
    "",
    "RÉPONSES AUX OBJECTIONS",
    report.objectionResponses
      .map((item) => `${item.objection}\n${item.response}`)
      .join("\n\n"),
    "",
    "PLAN D’ACTION",
    report.actionPlan.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    "",
    "VERDICT FINAL",
    `${verdictLabels[report.finalVerdict.status]} — ${report.finalVerdict.headline}`,
    report.finalVerdict.summary,
    `Prochain mouvement : ${report.finalVerdict.nextMove}`
  ].join("\n");
}

function formatList(items: string[]) {
  return items.length ? items.map((item) => `- ${item}`).join("\n") : "- Non disponible";
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  }).format(value);
}
