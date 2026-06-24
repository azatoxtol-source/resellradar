import Link from "next/link";
import { Compass } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-void">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/[0.05]">
            <Compass className="h-4 w-4 text-moss" aria-hidden="true" />
          </span>
          <div>
            <p className="font-semibold text-ink">OffrePilot</p>
            <p className="text-xs text-muted">Prix clair. Proposition solide.</p>
          </div>
        </div>
        <nav aria-label="Navigation de pied de page" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/comment-ca-marche" className="text-sm font-medium text-muted hover:text-white">
            Comment ça marche
          </Link>
          <Link href="/pricing" className="text-sm font-medium text-muted hover:text-white">
            Tarifs
          </Link>
          <Link href="/login" className="text-sm font-medium text-muted hover:text-white">
            Connexion
          </Link>
          <Link
            href="/signup?next=/dashboard/new-opportunity"
            className="text-sm font-semibold text-moss"
          >
            Commencer gratuitement
          </Link>
        </nav>
      </div>
    </footer>
  );
}
