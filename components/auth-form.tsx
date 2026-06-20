"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient, hasSupabaseBrowserEnv } from "@/lib/supabase/browser";
import { getPublicAppUrl, getSupabaseConfigStatus } from "@/lib/supabase/config";

type AuthFormProps = {
  mode: "login" | "signup";
  nextPath?: string;
};

export function AuthForm({ mode, nextPath = "/dashboard" }: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"error" | "success">("error");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setMessage("");
    setMessageTone("error");

    const supabaseStatus = getSupabaseConfigStatus();

    if (supabaseStatus === "invalid") {
      setIsLoading(false);
      setMessage(
        "Configuration Supabase incomplète. Vérifie l’URL du projet et la clé anonyme."
      );
      return;
    }

    if (supabaseStatus === "demo") {
      localStorage.setItem(
        "resellradar_demo_session",
        JSON.stringify({ email, createdAt: new Date().toISOString() })
      );
      router.push(nextPath);
      router.refresh();
      return;
    }

    if (!hasSupabaseBrowserEnv()) {
      setIsLoading(false);
      setMessage("Supabase est indisponible. Réessaie dans quelques instants.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    const appUrl = getPublicAppUrl(window.location.origin);
    let authResult;

    try {
      authResult =
        mode === "login"
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({
              email,
              password,
              options: {
                emailRedirectTo: `${appUrl ?? window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`
              }
            });
    } catch {
      setIsLoading(false);
      setMessage("Supabase ne répond pas. Vérifie ta connexion puis réessaie.");
      return;
    }

    const { data, error } = authResult;

    setIsLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (mode === "signup" && !data.session) {
      setMessageTone("success");
      setMessage("Compte créé. Confirme ton email, puis connecte-toi pour accéder au dashboard.");
      return;
    }

    router.push(nextPath);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-lg bg-mint text-moss">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-semibold text-ink">
            {mode === "login" ? "Connexion" : "Créer un compte"}
          </h2>
          <p className="text-sm text-ink/62">Email et mot de passe</p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-semibold text-ink">Email</span>
          <span className="mt-2 flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-3">
            <Mail className="h-4 w-4 text-ink/48" aria-hidden="true" />
            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full bg-transparent text-sm outline-none"
              placeholder="toi@boutique.fr"
            />
          </span>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-ink">Mot de passe</span>
          <input
            required
            minLength={6}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-moss"
            placeholder="6 caractères minimum"
          />
        </label>
      </div>

      {message ? (
        <p
          className={`mt-4 rounded-lg px-3 py-2 text-sm font-medium ${
            messageTone === "success" ? "bg-mint text-moss" : "bg-coral/10 text-coral"
          }`}
        >
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isLoading}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Chargement..." : mode === "login" ? "Se connecter" : "Créer le compte"}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}
