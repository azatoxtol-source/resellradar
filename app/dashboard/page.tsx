import { DashboardOverview } from "@/components/dashboard-overview";
import { NewAnalysisLink } from "@/components/new-analysis-link";
import { getDashboardAccountData } from "@/lib/account";

export default async function DashboardPage() {
  const { analyses, usage } = await getDashboardAccountData();

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-lg border border-white/10 bg-panel p-5 shadow-soft lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="text-sm font-semibold text-coral">
            {usage.plan === "pro" ? "Plan Pro actif" : "Plan gratuit"}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">
            Transforme chaque demande client en prochaine étape claire.
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">
            Analyse le prix, renforce le périmètre et récupère une proposition ainsi qu’une réponse
            client prêtes à envoyer. Chaque rapport reste accessible dans ton historique.
          </p>
        </div>
        <NewAnalysisLink
          className="primary-action px-5"
        >
          Créer une opportunité
        </NewAnalysisLink>
      </section>

      <DashboardOverview analyses={analyses} usage={usage} />
    </div>
  );
}
