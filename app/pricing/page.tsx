import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, Gauge, ShieldCheck } from "lucide-react";
import { PricingCta } from "@/components/pricing-cta";
import { pricingPlans } from "@/lib/pricing";

const questions = [
  {
    title: "Quand le quota est-il remis à zéro ?",
    text: "Au début de chaque mois. Les rapports déjà créés restent accessibles dans ton historique."
  },
  {
    title: "Que se passe-t-il après 3 analyses gratuites ?",
    text: "Tu peux toujours consulter ton historique. L’application te propose ensuite le plan Pro pour continuer."
  },
  {
    title: "Le paiement Pro est-il déjà actif ?",
    text: "Non. Cette première version prépare l’offre et le parcours. Aucun paiement ne peut encore être effectué."
  }
];

export default function PricingPage() {
  return (
    <main>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase text-coral">Tarifs</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-normal text-ink sm:text-6xl">
            Un quota adapté à ton rythme de vente, remis à zéro chaque mois.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/68">
            Commence avec 3 analyses mensuelles gratuites. Le plan Pro à 12,90 EUR par mois est
            prévu pour les vendeurs qui publient régulièrement.
          </p>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-ink/66">
            <span className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-moss" aria-hidden="true" />
              Quotas mensuels
            </span>
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-moss" aria-hidden="true" />
              Aucun paiement actif
            </span>
            <span className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-moss" aria-hidden="true" />
              Usage visible dans le dashboard
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-2">
          {pricingPlans.map((plan) => (
            <article
              key={plan.key}
              className={`rounded-lg border p-6 ${
                plan.highlighted
                  ? "border-moss bg-ink text-white shadow-soft"
                  : "border-line bg-white text-ink"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">{plan.name}</h2>
                  <p className={plan.highlighted ? "mt-2 text-white/68" : "mt-2 text-ink/62"}>
                    {plan.description}
                  </p>
                </div>
                {plan.highlighted ? (
                  <span className="rounded-lg bg-amber px-2 py-1 text-xs font-bold text-ink">
                    Bientôt disponible
                  </span>
                ) : (
                  <span className="rounded-lg bg-mint px-2 py-1 text-xs font-bold text-moss">
                    Disponible
                  </span>
                )}
              </div>

              <div className="mt-7 flex items-end gap-2">
                <p className="text-4xl font-semibold">{plan.price}</p>
                <p
                  className={
                    plan.highlighted ? "pb-1 text-sm text-white/62" : "pb-1 text-sm text-ink/56"
                  }
                >
                  {plan.cadence}
                </p>
              </div>
              {plan.highlighted ? (
                <p className="mt-2 text-xs font-semibold text-amber">Prix de lancement prévu</p>
              ) : null}

              <div className="mt-7 space-y-3">
                {plan.features.map((feature) => (
                  <p
                    key={feature}
                    className={`flex items-center gap-2 text-sm ${
                      plan.highlighted ? "text-white/82" : "text-ink/72"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        plan.highlighted ? "text-amber" : "text-moss"
                      }`}
                      aria-hidden="true"
                    />
                    {feature}
                  </p>
                ))}
              </div>

              <PricingCta plan={plan.key} highlighted={plan.highlighted} />
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-lg border border-amber/50 bg-amber/15 p-5">
          <p className="font-semibold text-ink">Première version commerciale en préparation</p>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-ink/66">
            Le plan Gratuit est utilisable dès maintenant. Le bouton Pro est volontairement
            désactivé tant que le paiement et la facturation ne sont pas intégrés.
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase text-moss">Questions fréquentes</p>
            <h2 className="mt-3 text-3xl font-semibold text-ink">Une offre simple et transparente.</h2>
          </div>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {questions.map((question) => (
              <div key={question.title}>
                <h3 className="font-semibold text-ink">{question.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/62">{question.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <h2 className="text-3xl font-semibold text-ink">Commence par ton premier article.</h2>
          <p className="mt-3 text-sm leading-6 text-ink/62">
            Crée ton compte gratuit, génère ton rapport et retrouve-le dans ton historique.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/comment-ca-marche"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:border-moss"
          >
            Comment ça marche
          </Link>
          <Link
            href="/signup?next=/dashboard/new-analysis"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss"
          >
            Créer mon compte
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
