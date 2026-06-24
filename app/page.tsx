import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeEuro,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Gauge,
  History,
  MessageSquareReply,
  ShieldCheck,
  Sparkles,
  Target,
  Zap
} from "lucide-react";
import { ListingTransformation } from "@/components/listing-transformation";
import { pricingPlans } from "@/lib/pricing";

const benefits = [
  {
    icon: BadgeEuro,
    title: "Défends un prix cohérent",
    text: "Obtiens un prix minimum, un prix recommandé et une option ambitieuse à partir de tes données."
  },
  {
    icon: ClipboardCheck,
    title: "Cadre ton devis",
    text: "Repère les zones floues, les risques de périmètre et les informations à demander."
  },
  {
    icon: MessageSquareReply,
    title: "Réponds sans hésiter",
    text: "Récupère une réponse client et des réponses aux objections adaptées au contexte."
  },
  {
    icon: Target,
    title: "Fais avancer la vente",
    text: "Termine avec un verdict et cinq actions prioritaires, pas avec une analyse abstraite."
  }
];

const steps = [
  ["01", "Décris la mission", "Besoin, livrables, temps, coûts et contexte client."],
  ["02", "Lance l’analyse", "L’IA évalue le prix, le périmètre et la proposition."],
  ["03", "Passe à l’action", "Copie les textes utiles et retrouve tout dans l’historique."]
];

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-paper">
      <section className="relative isolate flex min-h-[calc(100svh-150px)] items-center overflow-hidden border-b border-white/10 bg-void">
        <Image
          src="/images/offrepilot-liquid-chrome.png"
          alt=""
          fill
          priority
          className="-z-20 object-cover object-[70%_center]"
          sizes="100vw"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,7,10,0.98)_0%,rgba(5,7,10,0.9)_38%,rgba(5,7,10,0.18)_72%,rgba(5,7,10,0.06)_100%)]" />
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-chrome backdrop-blur-md">
              <Sparkles className="h-4 w-4 text-moss" aria-hidden="true" />
              Assistant commercial IA pour indépendants
            </p>
            <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.06] text-white sm:text-6xl lg:text-7xl">
              Fixe ton prix. Améliore ton devis. Signe plus de clients.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/68 sm:text-lg sm:leading-8">
              Transforme une demande client en prix recommandé, proposition commerciale
              convaincante et réponse prête à envoyer.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup?next=/dashboard/new-opportunity"
                className="primary-action px-5"
              >
                Analyser une opportunité
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="#avant-apres" className="secondary-action px-5">
                Voir un rapport concret
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/58">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-moss" aria-hidden="true" />
                3 analyses par mois
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-moss" aria-hidden="true" />
                Sans carte bancaire
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-coral" aria-hidden="true" />
                Tes données, tes décisions
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-panel/70">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            ["5 minutes", "pour cadrer une opportunité"],
            ["1 rapport", "du prix à la réponse client"],
            ["3 actions", "pour copier et envoyer"]
          ].map(([value, label]) => (
            <div key={value} className="border-l border-white/18 pl-4">
              <p className="text-2xl font-semibold text-white">{value}</p>
              <p className="mt-1 text-sm text-muted">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="avant-apres" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="eyebrow">Exemple concret</p>
          <h2 className="mt-3 text-3xl font-semibold text-white sm:text-5xl">
            D’un prix hésitant à une proposition prête à défendre.
          </h2>
          <p className="mt-5 text-lg leading-8 text-muted">
            OffrePilot utilise le périmètre, le temps, les coûts, le budget communiqué et tes
            échanges pour construire une recommandation argumentée.
          </p>
        </div>
        <div className="mt-10">
          <ListingTransformation />
        </div>
      </section>

      <section className="border-y border-white/10 bg-void">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="eyebrow">Ce que tu obtiens</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
              Un copilote pour décider et répondre.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
              Une lecture structurée de l’opportunité, suivie de textes directement utilisables.
            </p>
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => (
              <article key={benefit.title} className="bg-panel p-5">
                <span className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-coral">
                  <benefit.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-white">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{benefit.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow">Parcours simple</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
              De la demande client à la prochaine étape commerciale.
            </h2>
          </div>
          <Link
            href="/comment-ca-marche"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-coral"
          >
            Voir comment ça marche
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map(([number, title, text]) => (
            <article key={number} className="glass-subtle p-5">
              <span className="font-mono text-xs font-semibold text-moss">{number}</span>
              <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-panel">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <p className="eyebrow">Tarifs bêta</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
                Commence gratuitement. Passe Pro quand ton activité accélère.
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted">
                Les quotas sont remis à zéro chaque mois. Le paiement Pro sera activé après la bêta.
              </p>
            </div>
            <Link href="/pricing" className="secondary-action">
              Comparer les offres
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {pricingPlans.map((plan) => (
              <article
                key={plan.key}
                className={`rounded-lg border p-6 ${
                  plan.highlighted
                    ? "border-coral/45 bg-white/[0.075] shadow-metal"
                    : "border-white/10 bg-void/55"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-semibold text-white">{plan.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{plan.description}</p>
                  </div>
                  {plan.highlighted ? (
                    <span className="rounded-lg border border-coral/30 bg-coral/10 px-2 py-1 text-xs font-bold text-coral">
                      Bientôt
                    </span>
                  ) : null}
                </div>
                <div className="mt-6 flex items-end gap-2">
                  <p className="text-4xl font-semibold text-white">{plan.price}</p>
                  <p className="pb-1 text-sm text-muted">{plan.cadence}</p>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {plan.features.slice(0, 4).map((feature) => (
                    <p key={feature} className="flex items-center gap-2 text-sm text-white/72">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-moss" aria-hidden="true" />
                      {feature}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-moss">
            <Zap className="h-4 w-4" aria-hidden="true" />
            Ta prochaine proposition peut être plus simple à défendre
          </p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold text-white sm:text-4xl">
            Analyse une opportunité avant d’envoyer ton prochain devis.
          </h2>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
            <span className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-coral" aria-hidden="true" />
              Rapport en quelques secondes
            </span>
            <span className="flex items-center gap-2">
              <History className="h-4 w-4 text-coral" aria-hidden="true" />
              Historique sauvegardé
            </span>
            <span className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-coral" aria-hidden="true" />
              Décisions concrètes
            </span>
          </div>
        </div>
        <Link href="/signup?next=/dashboard/new-opportunity" className="primary-action px-5">
          Commencer gratuitement
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
