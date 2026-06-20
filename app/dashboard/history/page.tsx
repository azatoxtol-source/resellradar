import { AnalysisHistory } from "@/components/analysis-history";
import { getDashboardAccountData } from "@/lib/account";

type HistoryPageProps = {
  searchParams: Promise<{
    analysis?: string;
  }>;
};

export default async function HistoryPage({ searchParams }: HistoryPageProps) {
  const [{ analysis }, { analyses, usage }] = await Promise.all([
    searchParams,
    getDashboardAccountData()
  ]);

  return <AnalysisHistory initialAnalyses={analyses} initialSelectedId={analysis} usage={usage} />;
}
