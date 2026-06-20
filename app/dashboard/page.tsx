import { DashboardOverview } from "@/components/dashboard-overview";
import { NewAnalysisLink } from "@/components/new-analysis-link";
import { getDashboardAccountData } from "@/lib/account";

export default async function DashboardPage() {
  const { analyses, usage } = await getDashboardAccountData();

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-lg border border-line bg-white p-5 shadow-soft lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="text-sm font-semibold text-coral">
            {usage.plan === "pro" ? "Plan Pro actif" : "Plan gratuit"}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">
            Pilote tes annonces Vinted avec des décisions prix claires.
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-ink/66">
            Crée une analyse, sauvegarde le rapport dans ton compte et retrouve ton historique
            vendeur à tout moment. ResellRadar reste basé uniquement sur les informations que tu
            fournis.
          </p>
        </div>
        <NewAnalysisLink
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-moss"
        >
          Créer une nouvelle analyse
        </NewAnalysisLink>
      </section>

      <DashboardOverview analyses={analyses} usage={usage} />
    </div>
  );
}
