export type CompetitorInput = {
  label: string;
  price?: string;
  notes: string;
};

export type AnalysisInput = {
  itemName: string;
  itemType: string;
  brand: string;
  sizeLabel: string;
  itemCondition: string;
  category: string;
  currentPrice: number;
  purchasePrice?: number;
  currentDescription: string;
  competitors: CompetitorInput[];
  observedFavorites?: number;
  observedViews?: number;
  saleGoal: "fast" | "margin";
  photoSummary: string[];
};

export type PriceRecommendation = {
  currentPrice: number;
  competitiveRange: {
    min: number;
    max: number;
    rationale: string;
  };
  fastSalePrice: number;
  marginPrice: number;
  analysis: string;
};

export type CompetitorAnalysis = {
  summary: string;
  priceSignals: string[];
  positioningGaps: string[];
  userProvidedSignals: string[];
};

export type PhotoAdvice = {
  wornPhoto: string;
  labelPhoto: string;
  flawsPhoto: string;
  materialPhoto: string;
  fitPhoto: string;
};

export type VerdictDecision = {
  recommended: boolean;
  reason: string;
};

export type FinalVerdict = {
  keepPrice: VerdictDecision;
  lowerPrice: VerdictDecision;
  improveTitle: VerdictDecision;
  retakePhotos: VerdictDecision;
  addMeasurements: VerdictDecision;
  summary: string;
};

export type AnalysisReport = {
  globalScore: number;
  price: PriceRecommendation;
  optimizedTitle: string;
  optimizedDescription: string;
  weaknesses: string[];
  competitorAnalysis: CompetitorAnalysis;
  photoAdvice: PhotoAdvice;
  actionPlan: string[];
  finalVerdict: FinalVerdict;
};

export type StoredAnalysis = {
  id: string;
  createdAt: string;
  itemName: string;
  itemType?: string;
  brand?: string;
  sizeLabel?: string;
  itemCondition?: string;
  category: string;
  currentPrice: number;
  saleGoal?: "fast" | "margin";
  report: AnalysisReport;
};

export type UserPlan = "free" | "pro";

export type UserProfile = {
  id: string;
  email?: string;
  plan: UserPlan;
};

export type UsageState = {
  plan: UserPlan;
  analysisCount: number;
  planLimit: number;
  remainingAnalyses: number;
  resetsAt: string;
  isLimitReached: boolean;
  isDemoMode: boolean;
};

export type PricingPlan = {
  key: "free" | "pro";
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  highlighted?: boolean;
};
