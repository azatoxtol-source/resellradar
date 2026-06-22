"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BriefcaseBusiness,
  Clock3,
  Coins,
  Crown,
  FileText,
  Gauge,
  Loader2,
  MessageSquareText,
  PlusCircle,
  ReceiptText,
  RotateCcw,
  Sparkles,
  Target,
  UserRound,
  WalletCards
} from "lucide-react";
import { ReportPanel } from "@/components/report-panel";
import { addStoredAnalysis, readStoredAnalyses } from "@/lib/storage";
import type {
  OpportunityGoal,
  StoredAnalysis,
  UsageState
} from "@/lib/types";

const serviceTypes = [
  "Conseil / audit",
  "Design / création",
  "Développement web",
  "Marketing / acquisition",
  "Rédaction / contenu",
  "Photo / vidéo",
  "Formation / coaching",
  "Gestion de projet",
  "Autre prestation"
];

const goalOptions: Array<{
  value: OpportunityGoal;
  label: string;
  text: string;
}> = [
  {
    value: "sign_fast",
    label: "Signer rapidement",
    text: "Réduire les frictions et obtenir une décision claire."
  },
  {
    value: "protect_margin",
    label: "Protéger ma marge",
    text: "Défendre la valeur et cadrer précisément le périmètre."
  },
  {
    value: "negotiate",
    label: "Négocier",
    text: "Préparer une réponse sans accorder une remise trop vite."
  },
  {
    value: "follow_up",
    label: "Relancer",
    text: "Rouvrir la conversation avec un message utile."
  }
];

type AnalysisApiPayload = {
  analysis?: StoredAnalysis;
  usage?: UsageState;
  code?: string;
  error?: string;
};

type NewAnalysisFormProps = {
  usage: UsageState;
};

export function NewAnalysisForm({ usage }: NewAnalysisFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [goal, setGoal] = useState<OpportunityGoal>("sign_fast");
  const [result, setResult] = useState<StoredAnalysis | null>(null);
  const [currentUsage, setCurrentUsage] = useState(usage);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!usage.isDemoMode) {
      return;
    }

    const analysisCount = readStoredAnalyses().length;
    setCurrentUsage({
      ...usage,
      analysisCount,
      remainingAnalyses: Math.max(0, usage.planLimit - analysisCount),
      isLimitReached: analysisCount >= usage.planLimit
    });
  }, [usage]);

  function resetAnalysis() {
    formRef.current?.reset();
    setGoal("sign_fast");
    setResult(null);
    setError("");
    setIsLoading(false);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (currentUsage.isLimitReached) {
      setError(
        currentUsage.plan === "free"
          ? "Tu as utilisé tes 3 analyses gratuites ce mois-ci. Découvre le plan Pro pour continuer."
          : "Tu as utilisé tes 30 analyses Pro ce mois-ci."
      );
      return;
    }

    setIsLoading(true);
    const formData = new FormData(event.currentTarget);
    formData.set("goal", goal);

    let response: Response;
    let payload: AnalysisApiPayload;

    try {
      response = await fetch("/api/analyses", {
        method: "POST",
        body: formData
      });
      payload = (await response.json()) as AnalysisApiPayload;
    } catch {
      setIsLoading(false);
      setError("Le serveur ne répond pas. Vérifie ta connexion puis réessaie.");
      return;
    }

    setIsLoading(false);

    if (!response.ok) {
      if (payload.code === "PLAN_LIMIT_REACHED" && payload.usage) {
        setCurrentUsage(payload.usage);
      }

      if (payload.code === "AUTH_REQUIRED") {
        setError("Ta session a expiré. Reconnecte-toi pour lancer l’analyse.");
        return;
      }

      setError(payload.error ?? "Impossible de générer le rapport pour le moment.");
      return;
    }

    if (!payload.analysis) {
      setError("Le rapport n’a pas été renvoyé par l’API.");
      return;
    }

    if (currentUsage.isDemoMode) {
      addStoredAnalysis(payload.analysis);
    }

    if (payload.usage) {
      setCurrentUsage(payload.usage);
    } else if (currentUsage.isDemoMode) {
      const nextCount = currentUsage.analysisCount + 1;
      setCurrentUsage({
        ...currentUsage,
        analysisCount: nextCount,
        remainingAnalyses: Math.max(0, currentUsage.planLimit - nextCount),
        isLimitReached: nextCount >= currentUsage.planLimit
      });
    }

    setResult(payload.analysis);
    router.refresh();
  }

  if (currentUsage.isLimitReached && !result) {
    return (
      <section className="rounded-lg border border-coral/30 bg-white p-6 shadow-soft">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <span className="grid h-12 w-12 place-items-center rounded-lg bg-coral/10 text-coral">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-5 text-sm font-semibold text-coral">Quota mensuel atteint</p>
            <h2 className="mt-2 text-3xl font-semibold text-ink">
              {currentUsage.plan === "free"
                ? "Tes 3 analyses gratuites ont été utilisées."
                : "Tes 30 analyses Pro ont été utilisées."}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/66">
              Ton historique reste disponible. Le quota sera remis à zéro au début du mois
              prochain.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {currentUsage.plan === "free" ? (
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-moss"
                >
                  Découvrir le plan Pro
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
              <Link
                href="/dashboard/history"
                className="inline-flex items-center justify-center rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/30"
              >
                Voir l’historique
              </Link>
            </div>
          </div>
          <div className="rounded-lg border border-line bg-paper p-5">
            <p className="text-sm font-semibold text-ink">
              Plan {currentUsage.plan === "pro" ? "Pro" : "Gratuit"}
            </p>
            <p className="mt-2 text-4xl font-semibold text-ink">
              {currentUsage.analysisCount}/{currentUsage.planLimit}
            </p>
            <p className="mt-2 text-sm leading-6 text-ink/62">
              opportunités analysées ce mois-ci
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className={result ? "grid gap-6 xl:grid-cols-[0.88fr_1.12fr]" : "mx-auto max-w-4xl"}>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="rounded-lg border border-line bg-white p-5 shadow-soft"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-mint text-moss">
            <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-2xl font-semibold text-ink">Nouvelle opportunité</h2>
            <p className="mt-1 text-sm leading-6 text-ink/64">
              Renseigne ce que tu sais. OffrePilot signalera clairement les hypothèses et les
              informations manquantes.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-paper px-3 py-2 text-xs font-semibold text-ink/68">
              <Crown className="h-4 w-4 text-moss" aria-hidden="true" />
              Plan {currentUsage.plan === "pro" ? "Pro" : "Gratuit"} ·{" "}
              {currentUsage.analysisCount}/{currentUsage.planLimit} ce mois-ci
            </p>
          </div>
        </div>

        <section className="mt-6 rounded-lg border border-line bg-paper p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-moss">
            <UserRound className="h-4 w-4" aria-hidden="true" />
            1. Contexte commercial
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Nom du prospect ou du projet" className="sm:col-span-2">
              <input
                required
                name="prospectName"
                className={inputClass}
                placeholder="Ex. Atelier Noma — refonte d’identité"
              />
            </Field>
            <Field label="Ton métier">
              <input
                required
                name="userProfession"
                className={inputClass}
                placeholder="Ex. Designer freelance"
              />
            </Field>
            <Field label="Type de prestation">
              <select required name="serviceType" defaultValue="" className={inputClass}>
                <option value="" disabled>
                  Sélectionner
                </option>
                {serviceTypes.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Description du besoin client" className="sm:col-span-2">
              <textarea
                required
                name="clientNeed"
                rows={5}
                className={textareaClass}
                placeholder="Quel résultat le client cherche-t-il ? Quel problème veut-il résoudre ?"
              />
            </Field>
            <Field label="Livrables prévus" className="sm:col-span-2">
              <textarea
                required
                name="deliverables"
                rows={4}
                className={textareaClass}
                placeholder="Ex. audit, recommandations, maquettes, atelier de restitution, deux séries de retours"
              />
            </Field>
          </div>
        </section>

        <section className="mt-4 rounded-lg border border-line bg-paper p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-coral">
            <Coins className="h-4 w-4" aria-hidden="true" />
            2. Temps et prix
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label="Temps de travail estimé"
              icon={<Clock3 className="h-4 w-4 text-moss" aria-hidden="true" />}
            >
              <NumberInput name="estimatedHours" required suffix="heures" placeholder="Ex. 24" />
            </Field>
            <Field
              label="Frais ou coûts éventuels"
              icon={<ReceiptText className="h-4 w-4 text-moss" aria-hidden="true" />}
            >
              <NumberInput name="estimatedCosts" suffix="EUR" placeholder="Optionnel" />
            </Field>
            <Field
              label="Prix envisagé"
              icon={<WalletCards className="h-4 w-4 text-coral" aria-hidden="true" />}
            >
              <NumberInput name="proposedPrice" required suffix="EUR" placeholder="Ex. 1500" />
            </Field>
            <Field label="Budget annoncé par le client">
              <NumberInput name="clientBudget" suffix="EUR" placeholder="Optionnel" />
            </Field>
          </div>
        </section>

        <section className="mt-4 rounded-lg border border-line bg-paper p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-moss">
            <FileText className="h-4 w-4" aria-hidden="true" />
            3. Proposition et conversation
          </p>
          <div className="mt-4 grid gap-4">
            <Field label="Texte actuel du devis ou de la proposition">
              <textarea
                name="currentProposal"
                rows={6}
                className={textareaClass}
                placeholder="Colle ton texte actuel, même s’il est encore incomplet."
              />
            </Field>
            <Field
              label="Dernier message reçu du client"
              icon={<MessageSquareText className="h-4 w-4 text-coral" aria-hidden="true" />}
            >
              <textarea
                name="lastClientMessage"
                rows={4}
                className={textareaClass}
                placeholder="Ex. Nous aimons l’approche, mais le budget est plus élevé que prévu."
              />
            </Field>
          </div>
        </section>

        <fieldset className="mt-4">
          <legend className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Target className="h-4 w-4 text-coral" aria-hidden="true" />
            Objectif principal
          </legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {goalOptions.map((option) => (
              <label
                key={option.value}
                className={`cursor-pointer rounded-lg border px-4 py-3 transition ${
                  goal === option.value
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-paper text-ink hover:border-moss"
                }`}
              >
                <input
                  type="radio"
                  name="goal"
                  value={option.value}
                  checked={goal === option.value}
                  onChange={() => setGoal(option.value)}
                  className="sr-only"
                />
                <span className="block text-sm font-semibold">{option.label}</span>
                <span
                  className={`mt-1 block text-xs leading-5 ${
                    goal === option.value ? "text-white/68" : "text-ink/58"
                  }`}
                >
                  {option.text}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {error ? (
          <p className="mt-4 rounded-lg bg-coral/10 px-3 py-2 text-sm font-medium text-coral">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            {isLoading ? "Analyse en cours..." : "Analyser l’opportunité"}
          </button>
          <button
            type="button"
            onClick={resetAnalysis}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/30"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Réinitialiser
          </button>
        </div>
      </form>

      {result ? (
        <aside className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-ink text-white">
                <Gauge className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-2xl font-semibold text-ink">Rapport généré</h2>
                <p className="mt-1 text-sm leading-6 text-ink/64">
                  L’opportunité est enregistrée dans ton historique.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetAnalysis}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-moss px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Nouvelle opportunité
            </button>
          </div>

          <div className="mt-6">
            <ReportPanel analysis={result} />
          </div>
        </aside>
      ) : null}
    </div>
  );
}

const inputClass =
  "mt-2 w-full rounded-lg border border-line bg-white px-3 py-3 text-sm outline-none focus:border-moss";
const textareaClass =
  "mt-2 w-full resize-y rounded-lg border border-line bg-white px-3 py-3 text-sm leading-6 outline-none focus:border-moss";

function Field({
  label,
  icon,
  className = "",
  children
}: {
  label: string;
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="flex items-center gap-2 text-sm font-semibold text-ink">
        {icon}
        {label}
      </span>
      {children}
    </label>
  );
}

function NumberInput({
  name,
  suffix,
  placeholder,
  required = false
}: {
  name: string;
  suffix: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <span className="mt-2 flex items-center rounded-lg border border-line bg-white px-3 py-3 focus-within:border-moss">
      <input
        required={required}
        min="0"
        step="0.01"
        name={name}
        type="number"
        className="w-full bg-transparent text-sm outline-none"
        placeholder={placeholder}
      />
      <span className="shrink-0 text-xs font-semibold text-ink/52">{suffix}</span>
    </span>
  );
}
