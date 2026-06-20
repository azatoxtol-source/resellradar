"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeEuro,
  Camera,
  Crown,
  Eye,
  FileText,
  Gauge,
  Heart,
  LinkIcon,
  Loader2,
  PlusCircle,
  Shirt,
  Sparkles,
  Target,
  Trash2,
  UploadCloud
} from "lucide-react";
import { ReportPanel } from "@/components/report-panel";
import { addStoredAnalysis } from "@/lib/storage";
import type { StoredAnalysis, UsageState } from "@/lib/types";

const categories = [
  "Vinted / vêtements",
  "Vinted / accessoires",
  "Friperie",
  "Sneakers",
  "E-commerce",
  "Maison vintage",
  "Autre"
];

const itemTypes = [
  "Veste",
  "Chemise",
  "Pull",
  "Pantalon",
  "Jean",
  "Robe",
  "Sac",
  "Chaussures",
  "Accessoire",
  "Autre"
];

const conditions = [
  "Neuf avec étiquette",
  "Neuf sans étiquette",
  "Très bon état",
  "Bon état",
  "État correct",
  "Avec défauts"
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
  const [competitors, setCompetitors] = useState("");
  const [saleGoal, setSaleGoal] = useState<"fast" | "margin">("fast");
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<StoredAnalysis | null>(null);
  const [currentUsage, setCurrentUsage] = useState(usage);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fileNames = useMemo(() => files.map((file) => file.name).join(", "), [files]);

  function resetAnalysis() {
    formRef.current?.reset();
    setCompetitors("");
    setSaleGoal("fast");
    setFiles([]);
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
          : "Tu as utilisé tes 50 analyses Pro ce mois-ci."
      );
      return;
    }

    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    formData.set("competitors", competitors);
    formData.set("saleGoal", saleGoal);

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
        setError("Ta session a expiré. Reconnecte-toi pour lancer une analyse.");
        return;
      }

      setError(payload.error ?? "Impossible de générer le rapport pour le moment.");
      return;
    }

    if (!payload.analysis) {
      setError("Le rapport n'a pas été renvoyé par l'API.");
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
                ? "Tu as utilisé tes 3 analyses gratuites ce mois-ci."
                : "Tu as utilisé tes 50 analyses Pro ce mois-ci."}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/66">
              {currentUsage.plan === "free"
                ? "Ton historique reste disponible. Découvre le plan Pro pour continuer à analyser tes articles avec 50 rapports par mois."
                : "Ton historique reste disponible. Ton quota sera remis à zéro au début du mois prochain."}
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
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/30"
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
              Le quota est remis à zéro au début de chaque mois.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className={result ? "grid gap-6 lg:grid-cols-[0.95fr_1.05fr]" : "mx-auto max-w-4xl"}>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="rounded-lg border border-line bg-white p-5 shadow-soft"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-mint text-moss">
            <PlusCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-2xl font-semibold text-ink">Informations de l’article</h2>
            <p className="mt-1 text-sm leading-6 text-ink/64">
              Renseigne uniquement ce que tu sais. ResellRadar utilise tes infos, sans scraping
              automatique.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-paper px-3 py-2 text-xs font-semibold text-ink/68">
              <Crown className="h-4 w-4 text-moss" aria-hidden="true" />
              {currentUsage.plan === "pro"
                ? `Plan Pro · ${currentUsage.analysisCount}/${currentUsage.planLimit} analyses ce mois-ci`
                : `Plan Gratuit · ${currentUsage.analysisCount}/${currentUsage.planLimit} analyses ce mois-ci`}
            </p>
          </div>
        </div>

        {currentUsage.isLimitReached ? (
          <div className="mt-5 rounded-lg border border-coral/30 bg-coral/10 p-4">
            <p className="text-sm font-semibold text-coral">
              Quota mensuel atteint.
            </p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-6 text-ink/66">
                {currentUsage.plan === "free"
                  ? "Le rapport généré reste disponible. Découvre Pro pour passer à 50 analyses par mois."
                  : "Le rapport généré reste disponible. Ton quota sera réinitialisé le mois prochain."}
              </p>
              {currentUsage.plan === "free" ? (
                <Link
                  href="/pricing"
                  className="inline-flex w-fit items-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white transition hover:bg-moss"
                >
                  Découvrir Pro
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="mt-6 rounded-lg border border-line bg-paper p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-moss">
            <Shirt className="h-4 w-4" aria-hidden="true" />
            1. Article
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold text-ink">Type d’article</span>
              <select
                required
                name="itemType"
                defaultValue=""
                className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-3 text-sm outline-none focus:border-moss"
              >
                <option value="" disabled>
                  Sélectionner un type
                </option>
                {itemTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-ink">Marque</span>
              <input
                name="brand"
                className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-3 text-sm outline-none focus:border-moss"
                placeholder="Ex. Levi's, Ralph Lauren, Nike"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-ink">Taille</span>
              <input
                name="sizeLabel"
                className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-3 text-sm outline-none focus:border-moss"
                placeholder="Ex. M, 38, W32 L30"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-ink">État</span>
              <select
                required
                name="itemCondition"
                defaultValue=""
                className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-3 text-sm outline-none focus:border-moss"
              >
                <option value="" disabled>
                  Sélectionner un état
                </option>
                {conditions.map((condition) => (
                  <option key={condition} value={condition}>
                    {condition}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-sm font-semibold text-ink">Nom de l’article</span>
            <input
              required
              name="itemName"
              className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-moss"
              placeholder="Ex. Veste Levi's denim vintage"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-ink">Catégorie</span>
            <select
              required
              name="category"
              defaultValue=""
              className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-moss"
            >
              <option value="" disabled>
                Sélectionner une catégorie
              </option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-ink">Prix actuel affiché</span>
            <div className="mt-2 flex items-center rounded-lg border border-line bg-paper px-3 py-3 focus-within:border-moss">
              <input
                required
                min="0"
                step="0.01"
                name="currentPrice"
                type="number"
                className="w-full bg-transparent text-sm outline-none"
                placeholder="Ex. 42"
              />
              <span className="text-sm font-semibold text-ink/52">EUR</span>
            </div>
          </label>

          <label className="block">
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <BadgeEuro className="h-4 w-4 text-moss" aria-hidden="true" />
              Prix d’achat
            </span>
            <div className="mt-2 flex items-center rounded-lg border border-line bg-paper px-3 py-3 focus-within:border-moss">
              <input
                min="0"
                step="0.01"
                name="purchasePrice"
                type="number"
                className="w-full bg-transparent text-sm outline-none"
                placeholder="Optionnel"
              />
              <span className="text-sm font-semibold text-ink/52">EUR</span>
            </div>
          </label>

          <fieldset className="sm:col-span-2">
            <legend className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Target className="h-4 w-4 text-coral" aria-hidden="true" />
              Objectif de vente
            </legend>
            <div className="mt-2 grid gap-2 rounded-lg border border-line bg-paper p-1 sm:grid-cols-2">
              {[
                { value: "fast", label: "Vente rapide", text: "Prix plus agressif pour générer vite des favoris." },
                { value: "margin", label: "Marge maximale", text: "Prix plus ambitieux avec meilleure annonce." }
              ].map((option) => (
                <label
                  key={option.value}
                  className={`cursor-pointer rounded-lg px-4 py-3 transition ${
                    saleGoal === option.value ? "bg-ink text-white" : "bg-white text-ink hover:bg-mint"
                  }`}
                >
                  <input
                    type="radio"
                    name="saleGoal"
                    value={option.value}
                    checked={saleGoal === option.value}
                    onChange={() => setSaleGoal(option.value as "fast" | "margin")}
                    className="sr-only"
                  />
                  <span className="block text-sm font-semibold">{option.label}</span>
                  <span className={`mt-1 block text-xs leading-5 ${saleGoal === option.value ? "text-white/68" : "text-ink/58"}`}>
                    {option.text}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Heart className="h-4 w-4 text-coral" aria-hidden="true" />
              Favoris actuels
            </span>
            <input
              min="0"
              step="1"
              name="observedFavorites"
              type="number"
              className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-moss"
              placeholder="Optionnel"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Eye className="h-4 w-4 text-moss" aria-hidden="true" />
              Vues actuelles
            </span>
            <input
              min="0"
              step="1"
              name="observedViews"
              type="number"
              className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-moss"
              placeholder="Optionnel"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <FileText className="h-4 w-4 text-moss" aria-hidden="true" />
              Description actuelle
            </span>
            <textarea
              required
              name="currentDescription"
              rows={5}
              className="mt-2 w-full resize-none rounded-lg border border-line bg-paper px-3 py-3 text-sm leading-6 outline-none focus:border-moss"
              placeholder="Décris l’état, la matière, la coupe, les mesures et les éventuels défauts."
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <LinkIcon className="h-4 w-4 text-coral" aria-hidden="true" />
              Prix concurrents observés
            </span>
            <textarea
              rows={5}
              value={competitors}
              onChange={(event) => setCompetitors(event.target.value)}
              className="mt-2 w-full resize-none rounded-lg border border-line bg-paper px-3 py-3 text-sm leading-6 outline-none focus:border-moss"
              placeholder="Ex. Veste Levi's similaire - 32 EUR - bon état - 8 favoris"
            />
            <p className="mt-2 text-xs leading-5 text-ink/54">
              Colle uniquement les infos que tu as vues toi-même : titre, prix, état, favoris,
              vues. ResellRadar ne va pas chercher les annonces automatiquement.
            </p>
          </label>

          <label className="block sm:col-span-2">
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Camera className="h-4 w-4 text-moss" aria-hidden="true" />
              Photos ou captures
            </span>
            <div className="mt-2 rounded-lg border border-dashed border-line bg-paper p-4">
              <input
                name="photos"
                type="file"
                multiple
                accept="image/*"
                onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
                className="w-full text-sm text-ink/70 file:mr-3 file:rounded-lg file:border-0 file:bg-ink file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
              />
              <p className="mt-3 flex items-center gap-2 text-sm text-ink/58">
                <UploadCloud className="h-4 w-4" aria-hidden="true" />
                {fileNames || "Aucun fichier sélectionné"}
              </p>
            </div>
          </label>
        </div>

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
            {isLoading ? "Analyse en cours..." : "Générer le rapport"}
          </button>
          <button
            type="button"
            onClick={resetAnalysis}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/30"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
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
                  Ton analyse est enregistrée. Copie les éléments utiles ou repars sur un nouvel
                  article.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetAnalysis}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-moss px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Créer une nouvelle analyse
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
