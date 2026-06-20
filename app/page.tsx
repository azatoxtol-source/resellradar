import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeEuro,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Gauge,
  History,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Zap
} from "lucide-react";
import { ListingTransformation } from "@/components/listing-transformation";
import { pricingPlans } from "@/lib/pricing";

const benefits = [
  {
    icon: BadgeEuro,
    title: "Décide ton prix",
    text: "Obtiens une fourchette concurrentielle, un prix vente rapide et un prix marge."
  },
  {
    icon: ClipboardCheck,
    title: "Publie plus vite",
    text: "Récupère un titre optimisé et une description structurée, prêts à copier."
  },
  {
    icon: Camera,
    title: "Rassure l’acheteur",
    text: "Suis une checklist photo précise : porté, étiquette, matière, coupe et défauts."
  },
  {
    icon: SearchCheck,
    title: "Comprends tes écarts",
    text: "Compare ton annonce aux prix et informations concurrents que tu saisis toi-même."
  }
];

const steps = [
  ["1", "Crée ton compte", "Commence avec 3 analyses gratuites chaque mois."],
  ["2", "Décris ton article", "Ajoute état, taille, prix, photos et observations concurrentes."],
  ["3", "Génère le rapport", "L’IA transforme tes informations en décisions concrètes."],
  ["4", "Copie l’annonce", "Récupère le titre, la description et le plan d’action."],
  ["5", "Suis ton historique", "Rouvre tes rapports et passe Pro quand ton volume augmente."]
];

export default function HomePage() {
  return (
    <main>
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Image
          src="/images/secondhand-denim.jpg"
          alt=""
          fill
          priority
          className="-z-20 object-cover object-[center_58%]"
          sizes="100vw"
        />
        <div className="absolute inset-0 -z-10 bg-[rgba(23,32,28,0.84)]" />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-20">
          <div className="max-w-4xl">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              ResellRadar · assistant IA pour la revente textile
            </p>
            <h1 className="mt-5 max-w-5xl text-4xl font-semibold leading-[1.06] tracking-normal sm:text-6xl lg:text-7xl">
              Analyse tes articles Vinted, trouve le bon prix et génère une annonce optimisée en
              quelques secondes.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/76">
              Passe d’une annonce approximative à une stratégie claire : prix conseillé, titre
              optimisé, description prête à copier, conseils photos et plan d’action.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup?next=/dashboard/new-analysis"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber px-5 py-3 text-sm font-bold text-ink shadow-soft transition hover:bg-mint"
              >
                Créer mon compte gratuit
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#avant-apres"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/22 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/16"
              >
                Voir l’avant / après
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-white/72">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber" aria-hidden="true" />
                3 analyses par mois
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber" aria-hidden="true" />
                Sans carte bancaire
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber" aria-hidden="true" />
                Aucun scraping automatique
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            ["2 minutes", "pour renseigner un article"],
            ["1 rapport", "avec les décisions à prendre"],
            ["3 boutons", "pour copier titre, description ou rapport"]
          ].map(([value, label]) => (
            <div key={value} className="border-l-2 border-moss pl-4">
              <p className="text-2xl font-semibold text-ink">{value}</p>
              <p className="mt-1 text-sm text-ink/62">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="avant-apres" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase text-coral">Exemple concret</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-ink sm:text-5xl">
            Une annonce plus précise, plus crédible et plus facile à acheter.
          </h2>
          <p className="mt-5 text-lg leading-8 text-ink/68">
            Cet exemple est entièrement fictif. Il montre comment ResellRadar transforme les
            informations saisies par le vendeur, sans consulter ni extraire de données depuis une
            marketplace.
          </p>
        </div>
        <div className="mt-10">
          <ListingTransformation />
        </div>
        <p className="mt-4 text-xs text-ink/46">
          Photo d’illustration :{" "}
          <a
            href="https://unsplash.com/es/fotos/una-persona-sosteniendo-una-chaqueta-vaquera-en-un-perchero-H-MiCNQ-xuM"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4"
          >
            Clem Onojeghuo / Unsplash
          </a>
        </p>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase text-moss">Ce que tu obtiens</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-ink sm:text-4xl">
              Un rapport conçu pour décider, pas pour remplir une page.
            </h2>
          </div>
          <div className="mt-9 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => (
              <div key={benefit.title}>
                <benefit.icon className="h-6 w-6 text-coral" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold text-ink">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/66">{benefit.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase text-coral">Parcours simple</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-ink sm:text-4xl">
              De l’inscription à l’annonce optimisée, sans détour.
            </h2>
          </div>
          <Link
            href="/comment-ca-marche"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-moss underline underline-offset-4"
          >
            Voir comment ça marche
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-5">
          {steps.map(([number, title, text]) => (
            <div key={number} className="border-t-2 border-line pt-4">
              <span className="text-sm font-bold text-coral">{number}</span>
              <h3 className="mt-3 font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink/62">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase text-amber">Tarifs de lancement</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">
                Teste gratuitement. Passe Pro quand ResellRadar entre dans ta routine.
              </h2>
              <p className="mt-4 text-sm leading-6 text-white/64">
                Quotas remis à zéro chaque mois. Le paiement Pro sera activé lors du lancement
                commercial.
              </p>
            </div>
            <Link
              href="/pricing"
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-mint"
            >
              Comparer les offres
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-2">
            {pricingPlans.map((plan) => (
              <article
                key={plan.key}
                className={`rounded-lg border p-5 ${
                  plan.highlighted ? "border-amber bg-white text-ink" : "border-white/16 bg-white/8"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-semibold">{plan.name}</h3>
                    <p
                      className={`mt-2 text-sm leading-6 ${
                        plan.highlighted ? "text-ink/62" : "text-white/66"
                      }`}
                    >
                      {plan.description}
                    </p>
                  </div>
                  {plan.highlighted ? (
                    <span className="rounded-lg bg-amber px-2 py-1 text-xs font-bold text-ink">
                      Prix prévu
                    </span>
                  ) : null}
                </div>
                <div className="mt-6 flex items-end gap-2">
                  <p className="text-4xl font-semibold">{plan.price}</p>
                  <p className={plan.highlighted ? "pb-1 text-sm text-ink/52" : "pb-1 text-sm text-white/52"}>
                    {plan.cadence}
                  </p>
                </div>
                <div className="mt-6 space-y-3">
                  {plan.features.slice(0, 4).map((feature) => (
                    <p
                      key={feature}
                      className={`flex items-center gap-2 text-sm ${
                        plan.highlighted ? "text-ink/72" : "text-white/78"
                      }`}
                    >
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          plan.highlighted ? "text-moss" : "text-amber"
                        }`}
                        aria-hidden="true"
                      />
                      {feature}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-moss">
            <Zap className="h-4 w-4" aria-hidden="true" />
            Ton prochain article peut être mieux positionné
          </p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-normal text-ink sm:text-4xl">
            Crée ton compte et transforme une annonce aujourd’hui.
          </h2>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink/62">
            <span className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-coral" aria-hidden="true" />
              Résultat en quelques secondes
            </span>
            <span className="flex items-center gap-2">
              <History className="h-4 w-4 text-coral" aria-hidden="true" />
              Rapports sauvegardés
            </span>
            <span className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-coral" aria-hidden="true" />
              Décisions concrètes
            </span>
          </div>
        </div>
        <Link
          href="/signup?next=/dashboard/new-analysis"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-moss"
        >
          Commencer gratuitement
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
