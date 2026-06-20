import Link from "next/link";
import {
  ArrowRight,
  BadgeEuro,
  Camera,
  ClipboardCheck,
  FileText,
  History,
  LockKeyhole,
  PlusCircle,
  SearchCheck,
  Sparkles,
  UserPlus
} from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    number: "01",
    title: "Crée ton compte",
    text: "Inscris-toi gratuitement. Tu arrives directement sur le formulaire de nouvelle analyse."
  },
  {
    icon: PlusCircle,
    number: "02",
    title: "Renseigne ton article",
    text: "Ajoute le type, la marque, la taille, l’état, ton prix, ta description et ton objectif de vente."
  },
  {
    icon: SearchCheck,
    number: "03",
    title: "Ajoute tes observations",
    text: "Colle les prix, titres, descriptions ou statistiques concurrentes que tu as relevés toi-même."
  },
  {
    icon: Sparkles,
    number: "04",
    title: "Génère ton rapport",
    text: "ResellRadar produit un score, une stratégie prix, une annonce optimisée et cinq actions prioritaires."
  },
  {
    icon: History,
    number: "05",
    title: "Copie, publie et retrouve",
    text: "Copie le titre ou la description, puis retrouve le rapport dans ton historique quand tu en as besoin."
  }
];

const inputs = [
  {
    icon: FileText,
    title: "Informations article",
    text: "Type, marque, taille, état, description et mesures."
  },
  {
    icon: BadgeEuro,
    title: "Repères de prix",
    text: "Prix actuel, prix d’achat et prix concurrents observés."
  },
  {
    icon: Camera,
    title: "Photos et captures",
    text: "Images de l’article ou captures ajoutées volontairement."
  },
  {
    icon: ClipboardCheck,
    title: "Objectif vendeur",
    text: "Vendre rapidement ou chercher une meilleure marge."
  }
];

export default function HowItWorksPage() {
  return (
    <main>
      <section className="border-b border-line bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase text-amber">Comment ça marche</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight tracking-normal sm:text-6xl">
            De tes informations à une annonce prête à publier.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/72">
            ResellRadar ne cherche rien à ta place sur une marketplace. Tu fournis les éléments
            utiles, l’IA les transforme en décisions commerciales claires.
          </p>
          <Link
            href="/signup?next=/dashboard/new-analysis"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-amber px-5 py-3 text-sm font-bold text-ink transition hover:bg-mint"
          >
            Lancer ma première analyse
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase text-coral">Le parcours</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-ink sm:text-4xl">
            Cinq étapes, du compte au rapport sauvegardé.
          </h2>
        </div>
        <div className="mt-10 divide-y divide-line border-y border-line">
          {steps.map((step) => (
            <article
              key={step.number}
              className="grid gap-5 py-7 md:grid-cols-[80px_52px_1fr] md:items-start"
            >
              <p className="text-2xl font-semibold text-coral">{step.number}</p>
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-mint text-moss">
                <step.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xl font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 max-w-3xl text-sm leading-7 text-ink/66">{step.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase text-moss">Ce que tu fournis</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-ink">
              Plus tes informations sont précises, plus le rapport devient utile.
            </h2>
            <p className="mt-4 text-sm leading-7 text-ink/66">
              Tu peux néanmoins commencer avec peu d’éléments. Le rapport signalera les hypothèses
              et les informations à ajouter pour améliorer la fiabilité.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {inputs.map((input) => (
              <div key={input.title}>
                <input.icon className="h-5 w-5 text-coral" aria-hidden="true" />
                <h3 className="mt-3 font-semibold text-ink">{input.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/62">{input.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-lg border border-line bg-ink p-6 text-white md:grid-cols-[auto_1fr_auto] md:items-center">
          <span className="grid h-12 w-12 place-items-center rounded-lg bg-white/10 text-amber">
            <LockKeyhole className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-2xl font-semibold">Tes données restent sous ton contrôle.</h2>
            <p className="mt-2 text-sm leading-6 text-white/68">
              Aucun scraping automatique, aucune connexion à ton compte marketplace et aucune
              publication à ta place.
            </p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:bg-mint"
          >
            Voir les offres
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
