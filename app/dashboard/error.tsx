"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function DashboardError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="rounded-lg border border-coral/30 bg-white p-6 shadow-soft">
      <AlertTriangle className="h-6 w-6 text-coral" aria-hidden="true" />
      <h2 className="mt-4 text-2xl font-semibold text-ink">
        Impossible de charger ton espace vendeur
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/66">
        La connexion à Supabase a échoué. Vérifie la configuration du projet et réessaie.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Réessayer
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-ink"
        >
          Retour à l’accueil
        </Link>
      </div>
    </section>
  );
}
