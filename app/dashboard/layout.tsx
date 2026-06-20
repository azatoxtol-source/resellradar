import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard-header";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const configStatus = getSupabaseConfigStatus();

  if (configStatus === "invalid") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <section className="rounded-lg border border-coral/30 bg-white p-6 shadow-soft">
          <AlertTriangle className="h-6 w-6 text-coral" aria-hidden="true" />
          <h1 className="mt-4 text-3xl font-semibold text-ink">
            Configuration Supabase incomplète
          </h1>
          <p className="mt-3 text-sm leading-6 text-ink/66">
            Renseigne ensemble `NEXT_PUBLIC_SUPABASE_URL` et
            `NEXT_PUBLIC_SUPABASE_ANON_KEY`, puis redémarre l’application.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss"
          >
            Retour à l’accueil
          </Link>
        </section>
      </main>
    );
  }

  if (configStatus === "configured") {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error
    } = await supabase!.auth.getUser();

    if (error || !user) {
      redirect("/login");
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardHeader />
      {children}
    </main>
  );
}
