import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

type LoginPageProps = {
  searchParams: Promise<{
    next?: string;
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, error } = await searchParams;
  const nextPath = normalizeNextPath(next);
  const callbackError =
    error === "supabase_config"
      ? "Configuration Supabase invalide. Vérifie les variables d’environnement."
      : error === "auth_callback"
        ? "Le lien de connexion est invalide ou expiré. Recommence la connexion."
        : null;

  return (
    <main className="mx-auto grid min-h-[calc(100vh-68px)] max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-normal text-moss">Connexion</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-normal text-ink sm:text-5xl">
          Retrouve tes opportunités et tes décisions commerciales.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
          Rouvre tes rapports, récupère tes propositions et prépare la prochaine réponse client sans
          repartir de zéro.
        </p>
        <p className="mt-6 text-sm text-white/66">
          Pas encore de compte ?{" "}
          <Link
            href={`/signup?next=${encodeURIComponent(nextPath)}`}
            className="font-semibold text-moss underline underline-offset-4"
          >
            Créer un compte
          </Link>
        </p>
        {callbackError ? (
          <p className="mt-5 rounded-lg bg-coral/10 px-4 py-3 text-sm font-medium text-coral">
            {callbackError}
          </p>
        ) : null}
      </section>
      <AuthForm mode="login" nextPath={nextPath} />
    </main>
  );
}

function normalizeNextPath(next?: string) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/dashboard";
  }

  return next;
}
