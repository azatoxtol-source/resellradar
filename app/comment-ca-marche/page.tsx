import Link from "next/link";
import {
  ArrowRight,
  BadgeEuro,
  BriefcaseBusiness,
  ClipboardCheck,
  FileText,
  History,
  LockKeyhole,
  MessageSquareText,
  Sparkles,
  Target,
  UserPlus
} from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    number: "01",
    title: "Crée ton compte",
    text: "Inscris-toi gratuitement et ouvre directement une nouvelle opportunité."
  },
  {
    icon: BriefcaseBusiness,
    number: "02",
    title: "Décris la mission",
    text: "Ajoute le besoin, les livrables, le temps estimé, tes coûts et le prix envisagé."
  },
  {
    icon: MessageSquareText,
    number: "03",
    title: "Ajoute le contexte client",
    text: "Colle ta proposition actuelle et le dernier message reçu, sans connecter ta messagerie."
  },
  {
    icon: Sparkles,
    number: "04",
    title: "Génère ton rapport",
    text: "OffrePilot analyse le prix et le périmètre, puis rédige la proposition et la réponse."
  },
  {
    icon: History,
    number: "05",
    title: "Copie et retrouve",
    text: "Utilise les textes utiles et rouvre le rapport depuis ton historique quand le prospect répond."
  }
];

const inputs = [
  {
    icon: FileText,
    title: "Besoin et livrables",
    text: "Le résultat attendu, ce qui est inclus et les limites de la mission."
  },
  {
    icon: BadgeEuro,
    title: "Temps, coûts et budget",
    text: "Tes propres chiffres servent de base à la recommandation."
  },
  {
    icon: ClipboardCheck,
    title: "Proposition actuelle",
    text: "Un brouillon suffit : l’outil repère ce qui manque et le restructure."
  },
  {
    icon: Target,
    title: "Objectif commercial",
    text: "Signer, protéger la marge, négocier ou relancer."
  }
];

export default function HowItWorksPage() {
  return (
    <main>
      <section className="border-b border-line bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase text-amber">Comment ça marche</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight tracking-normal sm:text-6xl">
            De la demande client à une proposition prête à défendre.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/72">
            Tu fournis le contexte commercial. OffrePilot transforme ces informations en prix,
            cadrage, proposition, réponses aux objections et prochaine étape.
          </p>
          <Link
            href="/signup?next=/dashboard/new-opportunity"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-amber px-5 py-3 text-sm font-bold text-ink transition hover:bg-mint"
          >
            Analyser ma première opportunité
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase text-coral">Le parcours</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-ink sm:text-4xl">
            Cinq étapes, de la mission au rapport sauvegardé.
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
              Plus le périmètre est précis, plus la recommandation devient défendable.
            </h2>
            <p className="mt-4 text-sm leading-7 text-ink/66">
              Tu peux néanmoins commencer avec un brouillon. Le rapport indique son niveau de
              confiance, les hypothèses utilisées et les informations à demander au prospect.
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
            <h2 className="text-2xl font-semibold">Tu gardes le contrôle de la décision.</h2>
            <p className="mt-2 text-sm leading-6 text-white/68">
              Aucun envoi automatique, aucune connexion à ta messagerie et aucune promesse de tarif
              de marché. Tu relis et tu décides avant d’envoyer.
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
