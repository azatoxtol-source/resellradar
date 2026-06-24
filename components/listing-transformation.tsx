import {
  ArrowRight,
  BadgeEuro,
  CheckCircle2,
  Copy,
  Gauge,
  TriangleAlert
} from "lucide-react";

export function ListingTransformation() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
      <article className="glass-panel p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-coral">Avant</p>
            <h3 className="mt-2 text-xl font-semibold text-ink">
              Refonte du site d’un cabinet
            </h3>
          </div>
          <p className="text-2xl font-semibold text-ink">1 500 EUR</p>
        </div>
        <div className="mt-5 rounded-lg border border-white/8 bg-void/65 p-4 text-sm leading-6 text-muted">
          Je peux refaire votre site avec une nouvelle maquette et intégrer les pages. Le projet
          prendra environ deux semaines. Dites-moi si cela vous convient.
        </div>
        <div className="mt-5 grid gap-3">
          {[
            "Périmètre et nombre de pages non définis",
            "Aucune limite sur les retours",
            "Prix difficile à défendre",
            "Pas de prochaine étape précise"
          ].map((item) => (
            <p key={item} className="flex items-center gap-2 text-sm font-medium text-coral">
              <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item}
            </p>
          ))}
        </div>
      </article>

      <span className="mx-auto grid h-11 w-11 rotate-90 place-items-center self-center rounded-lg border border-white/15 bg-panelStrong text-chrome shadow-soft lg:rotate-0">
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </span>

      <article className="rounded-lg border border-moss/35 bg-panel p-5 shadow-metal">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-moss">Après OffrePilot</p>
            <h3 className="mt-2 text-xl font-semibold text-ink">
              Proposition cadrée et prête à envoyer
            </h3>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-2 text-xs font-bold text-white">
            <Gauge className="h-4 w-4 text-moss" aria-hidden="true" />
            8,3/10
          </span>
        </div>
        <div className="mt-5 rounded-lg border border-white/8 bg-void/65 p-4 text-sm leading-6 text-white/72">
          <p className="font-semibold text-ink">Périmètre recommandé</p>
          <p className="mt-2">
            Arborescence, maquettes de 5 pages, intégration responsive, formulaire de contact et
            deux séries de retours.
          </p>
          <p className="mt-4 font-semibold text-ink">Prochaine étape</p>
          <p className="mt-2">Valider le périmètre et fixer la date de démarrage.</p>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <p className="flex items-center gap-2 text-sm font-semibold text-moss">
            <BadgeEuro className="h-4 w-4" aria-hidden="true" />
            Prix recommandé : 1 850 EUR
          </p>
          <p className="flex items-center gap-2 text-sm font-semibold text-moss">
            <Copy className="h-4 w-4" aria-hidden="true" />
            Proposition prête à copier
          </p>
          <p className="flex items-center gap-2 text-sm font-semibold text-moss sm:col-span-2">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Réponse préparée si le client demande une remise
          </p>
        </div>
      </article>
    </div>
  );
}
