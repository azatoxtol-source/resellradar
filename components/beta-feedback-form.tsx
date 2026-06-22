"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send } from "lucide-react";

type BetaFeedbackFormProps = {
  analysisId?: string;
};

const categories = [
  { value: "report", label: "Qualité du rapport" },
  { value: "bug", label: "Problème rencontré" },
  { value: "idea", label: "Idée d’amélioration" },
  { value: "other", label: "Autre" }
] as const;

export function BetaFeedbackForm({ analysisId }: BetaFeedbackFormProps) {
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState<(typeof categories)[number]["value"]>("report");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId,
          rating,
          category,
          message,
          pagePath: window.location.pathname
        })
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setStatus("error");
        setError(payload.error ?? "Impossible d’envoyer ton retour pour le moment.");
        return;
      }

      setStatus("success");
      setMessage("");
    } catch {
      setStatus("error");
      setError("Le serveur ne répond pas. Réessaie dans quelques instants.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-lg border border-moss/30 bg-mint p-5">
        <CheckCircle2 className="h-6 w-6 text-moss" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-semibold text-ink">Merci, retour reçu.</h2>
        <p className="mt-2 text-sm leading-6 text-ink/66">
          Ton avis sera utilisé pour améliorer les analyses de la bêta.
        </p>
        <Link
          href="/dashboard/new-opportunity"
          className="mt-5 inline-flex rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss"
        >
          Analyser une autre opportunité
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <div>
        <p className="text-sm font-semibold text-moss">Ton expérience</p>
        <h2 className="mt-1 text-2xl font-semibold text-ink">Aide-nous à améliorer OffrePilot</h2>
        <p className="mt-2 text-sm leading-6 text-ink/62">
          Deux minutes suffisent. Ne partage aucune donnée personnelle ou confidentielle.
        </p>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-ink">Note globale</legend>
        <div className="mt-2 flex gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-pressed={rating === value}
              className={`grid h-10 w-10 place-items-center rounded-lg border text-sm font-bold transition ${
                rating === value
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-paper text-ink hover:border-moss"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-ink">Sujet du retour</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {categories.map((option) => (
            <label
              key={option.value}
              className={`cursor-pointer rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                category === option.value
                  ? "border-moss bg-mint text-moss"
                  : "border-line bg-paper text-ink/72"
              }`}
            >
              <input
                type="radio"
                name="category"
                value={option.value}
                checked={category === option.value}
                onChange={() => setCategory(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-6 block">
        <span className="text-sm font-semibold text-ink">Ton retour</span>
        <textarea
          required
          minLength={10}
          maxLength={2000}
          rows={6}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="mt-2 w-full resize-none rounded-lg border border-line bg-paper px-3 py-3 text-sm leading-6 outline-none focus:border-moss"
          placeholder="Qu’est-ce qui t’a aidé ? Qu’est-ce qui manquait ou semblait incorrect ?"
        />
      </label>

      {error ? (
        <p className="mt-4 rounded-lg bg-coral/10 px-3 py-2 text-sm font-medium text-coral">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="h-4 w-4" aria-hidden="true" />
        )}
        {status === "loading" ? "Envoi..." : "Envoyer mon retour"}
      </button>
    </form>
  );
}
