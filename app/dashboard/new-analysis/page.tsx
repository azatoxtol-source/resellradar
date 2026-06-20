import { NewAnalysisForm } from "@/components/new-analysis-form";
import { getDashboardAccountData } from "@/lib/account";

type NewAnalysisPageProps = {
  searchParams: Promise<{
    fresh?: string;
  }>;
};

export default async function NewAnalysisPage({ searchParams }: NewAnalysisPageProps) {
  const [{ usage }, { fresh }] = await Promise.all([
    getDashboardAccountData(),
    searchParams
  ]);

  return <NewAnalysisForm key={fresh ?? "new-analysis"} usage={usage} />;
}
