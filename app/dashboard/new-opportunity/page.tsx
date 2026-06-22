import { NewAnalysisForm } from "@/components/new-analysis-form";
import { getDashboardAccountData } from "@/lib/account";

type NewOpportunityPageProps = {
  searchParams: Promise<{
    fresh?: string;
  }>;
};

export default async function NewOpportunityPage({
  searchParams
}: NewOpportunityPageProps) {
  const [{ usage }, { fresh }] = await Promise.all([
    getDashboardAccountData(),
    searchParams
  ]);

  return <NewAnalysisForm key={fresh ?? "new-opportunity"} usage={usage} />;
}
