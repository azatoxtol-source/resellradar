import Link from "next/link";
import { ArrowRight, FlaskConical, LockKeyhole, MessageSquareText } from "lucide-react";
import { BetaFeedbackForm } from "@/components/beta-feedback-form";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type BetaPageProps = {
  searchParams: Promise<{
    analysis?: string;
  }>;
};

export default async function BetaPage({ searchParams }: BetaPageProps) {
  const { analysis } = await searchParams;
  const configStatus = getSupabaseConfigStatus();
  let canSubmitFeedback = configStatus === "demo";

  if (configStatus === "configured") {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase!.auth.getUser();
    canSubmitFeedback = Boolean(user);
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
      <section>
        <p className="flex items-center gap-2 text-sm font-semibold uppercase text-coral">
          <FlaskConical className="h-4 w-4" aria-hidden="true" />
          Programme bêta
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-normal text-ink sm:text-5xl">
          Construisons un meilleur copilote pour les indépendants.
        </h1>
        <p className="mt-5 text-lg leading-8 text-ink/68">
          Les rapports fonctionnent, mais certaines recommandations peuvent encore manquer de
          précision. Ton retour nous aide à distinguer ce qui est vraiment utile de ce qui fait
          seulement joli sur une page.
        </p>
        <div className="mt-8 space-y-5">
          <div className="flex items-start gap-3">
            <MessageSquareText className="mt-1 h-5 w-5 shrink-0 text-moss" aria-hidden="true" />
            <div>
              <h2 className="font-semibold text-ink">Dis-nous ce qui t’aide à avancer</h2>
              <p className="mt-1 text-sm leading-6 text-ink/62">
                Prix, diagnostic, proposition, réponse client ou historique : chaque retour compte.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <LockKeyhole className="mt-1 h-5 w-5 shrink-0 text-moss" aria-hidden="true" />
            <div>
              <h2 className="font-semibold text-ink">Retour privé</h2>
              <p className="mt-1 text-sm leading-6 text-ink/62">
                Ton message est associé à ton compte uniquement pour comprendre le contexte du test.
              </p>
            </div>
          </div>
        </div>
      </section>

      {canSubmitFeedback ? (
        <BetaFeedbackForm analysisId={analysis} />
      ) : (
        <section className="rounded-lg border border-line bg-white p-6 shadow-soft">
          <MessageSquareText className="h-6 w-6 text-moss" aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-semibold text-ink">
            Connecte-toi pour envoyer ton retour.
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink/62">
            Cela nous permet de relier ton avis au bon rapport sans te demander de le décrire une
            seconde fois.
          </p>
          <Link
            href={`/login?next=${encodeURIComponent(
              analysis ? `/beta?analysis=${analysis}` : "/beta"
            )}`}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss"
          >
            Se connecter
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      )}
    </main>
  );
}
