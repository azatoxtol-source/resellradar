import Link from "next/link";
import { Compass, PlusCircle } from "lucide-react";
import { NewAnalysisLink } from "@/components/new-analysis-link";
import { SignOutButton } from "@/components/sign-out-button";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase/server";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";

const authenticatedLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/history", label: "Historique" },
  { href: "/beta", label: "Bêta" },
  { href: "/comment-ca-marche", label: "Comment ça marche" },
  { href: "/pricing", label: "Tarifs" }
];

const publicLinks = [
  { href: "/comment-ca-marche", label: "Comment ça marche" },
  { href: "/beta", label: "Bêta" },
  { href: "/pricing", label: "Tarifs" }
];

export async function SiteNav() {
  const configStatus = getSupabaseConfigStatus();
  const supabase = configStatus === "configured" ? await createSupabaseServerClient() : null;
  const {
    data: { user }
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const showAuthenticatedActions = hasSupabaseServerEnv() && user;
  const showAppActions = configStatus === "demo" || showAuthenticatedActions;
  const links = showAppActions
    ? authenticatedLinks
    : publicLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/88 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2 font-semibold text-ink">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink text-paper">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="truncate text-lg">OffrePilot</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink/72 transition hover:bg-white hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {configStatus === "invalid" ? (
            <span className="hidden rounded-lg bg-coral/10 px-3 py-2 text-xs font-semibold text-coral lg:inline-flex">
              Configuration Supabase incomplète
            </span>
          ) : null}
          {showAppActions ? (
            <>
              <NewAnalysisLink
                className="inline-flex items-center gap-2 rounded-lg bg-moss px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-ink"
              >
                Nouvelle opportunité
              </NewAnalysisLink>
              {showAuthenticatedActions ? <SignOutButton /> : null}
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-ink transition hover:bg-white sm:inline-flex"
              >
                Connexion
              </Link>
              <Link
                href="/signup?next=/dashboard/new-opportunity"
                className="inline-flex items-center gap-2 rounded-lg bg-moss px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-ink"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Nouvelle opportunité
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
