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
          Lance ton premier radar en moins de deux minutes.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-ink/68">
          Crée ton compte, profite de 3 analyses chaque mois et garde tes rapports au même endroit
          pour suivre tes décisions prix.
        </p>
        <div className="mt-6 grid gap-3 text-sm font-semibold text-ink/70">
          <p>1. Renseigne ton article et tes observations.</p>
          <p>2. Reçois ton prix conseillé et ton annonce optimisée.</p>
          <p>3. Copie le résultat et retrouve-le dans ton historique.</p>
        </div>
        <p className="mt-6 text-sm text-ink/66">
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
