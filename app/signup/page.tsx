import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

type SignupPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { next } = await searchParams;
  const nextPath = normalizeNextPath(next);

  return (
    <main className="mx-auto grid min-h-[calc(100vh-68px)] max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-normal text-coral">Inscription</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-normal text-ink sm:text-5xl">
          Prépare une proposition plus solide en quelques minutes.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
          Crée ton compte, analyse 3 opportunités chaque mois et garde tes rapports au même endroit.
        </p>
        <div className="mt-6 grid gap-3 text-sm font-semibold text-white/72">
          <p>1. Décris la mission et le contexte client.</p>
          <p>2. Reçois ton prix conseillé et ton diagnostic.</p>
          <p>3. Copie la proposition et la réponse prêtes à envoyer.</p>
        </div>
        <p className="mt-6 text-sm text-white/66">
          Déjà inscrit ?{" "}
          <Link
            href={`/login?next=${encodeURIComponent(nextPath)}`}
            className="font-semibold text-moss underline underline-offset-4"
          >
            Se connecter
          </Link>
        </p>
      </section>
      <AuthForm mode="signup" nextPath={nextPath} />
    </main>
  );
}

function normalizeNextPath(next?: string) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/dashboard";
  }

  return next;
}
