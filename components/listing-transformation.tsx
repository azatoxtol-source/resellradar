import Image from "next/image";
import {
  ArrowRight,
  BadgeEuro,
  CheckCircle2,
  Copy,
  Gauge,
  TriangleAlert
} from "lucide-react";

const optimizedDescription = [
  "Veste en jean bleu clair, coupe droite légèrement oversize.",
  "Taille M. Très bon état général, légères marques visibles sur les photos.",
  "Mesures : 54 cm aisselle à aisselle, 66 cm de longueur.",
  "Envoi rapide et soigné."
];

export function ListingTransformation() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
      <article className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
        <div className="relative aspect-[4/3] overflow-hidden bg-line">
          <Image
            src="/images/secondhand-denim.jpg"
            alt="Veste en jean dans une sélection de vêtements de seconde main"
            fill
            className="object-cover object-[center_58%]"
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
          <span className="absolute left-3 top-3 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-coral shadow-sm">
            Avant
          </span>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase text-ink/46">Annonce fictive</p>
              <h3 className="mt-2 text-xl font-semibold text-ink">Veste en jean</h3>
            </div>
            <p className="text-2xl font-semibold text-ink">48 EUR</p>
          </div>
          <p className="mt-4 text-sm leading-6 text-ink/62">
            Veste bleue en bon état. Taille M. Me contacter pour plus d’infos.
          </p>
          <div className="mt-5 grid gap-2">
            {[
              "Titre trop générique",
              "Prix sans repère concurrentiel",
              "Aucune mesure ni précision de coupe"
            ].map((item) => (
              <p key={item} className="flex items-center gap-2 text-sm font-medium text-coral">
                <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item}
              </p>
            ))}
          </div>
        </div>
      </article>

      <span className="mx-auto grid h-11 w-11 rotate-90 place-items-center rounded-lg bg-ink text-white lg:rotate-0">
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </span>

      <article className="overflow-hidden rounded-lg border border-moss bg-white shadow-soft">
        <div className="relative aspect-[4/3] overflow-hidden bg-line">
          <Image
            src="/images/secondhand-denim.jpg"
            alt=""
            fill
            className="object-cover object-[center_58%]"
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
          <span className="absolute left-3 top-3 rounded-lg bg-moss px-3 py-1.5 text-xs font-bold text-white shadow-sm">
            Après ResellRadar
          </span>
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-xs font-bold text-white shadow-sm">
            <Gauge className="h-4 w-4 text-amber" aria-hidden="true" />
            Score 8,7/10
          </span>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase text-moss">Titre optimisé</p>
              <h3 className="mt-2 text-xl font-semibold leading-7 text-ink">
                Veste denim vintage bleu clair coupe oversize M
              </h3>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-2xl font-semibold text-moss">39 EUR</p>
              <p className="mt-1 text-xs font-semibold text-ink/48">vente rapide</p>
            </div>
          </div>
          <div className="mt-4 space-y-2 text-sm leading-6 text-ink/68">
            {optimizedDescription.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-moss">
              <BadgeEuro className="h-4 w-4" aria-hidden="true" />
              Fourchette : 35-45 EUR
            </p>
            <p className="flex items-center gap-2 text-sm font-semibold text-moss">
              <Copy className="h-4 w-4" aria-hidden="true" />
              Prêt à copier
            </p>
            <p className="flex items-center gap-2 text-sm font-semibold text-moss sm:col-span-2">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Prochaine action : ajouter une photo portée et l’étiquette matière
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
