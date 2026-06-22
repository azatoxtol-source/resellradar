export type OpportunityGoal =
  | "sign_fast"
  | "protect_margin"
  | "negotiate"
  | "follow_up";

export type OpportunityInput = {
  prospectName: string;
  userProfession: string;
  serviceType: string;
  clientNeed: string;
  deliverables: string;
  estimatedHours: number;
  estimatedCosts?: number;
  proposedPrice: number;
  clientBudget?: number;
  currentProposal: string;
  lastClientMessage: string;
  goal: OpportunityGoal;
};

export type OpportunityConfidence = {
  level: "low" | "medium" | "high";
  reason: string;
};

export type OpportunityPriceAnalysis = {
  proposedPrice: number;
  minimumPrice: number;
  recommendedPrice: number;
  ambitiousPrice: number;
  implicitHourlyRate: number | null;
  estimatedCosts: number;
  negotiationRoom: string;
  analysis: string;
  assumptions: string[];
};

export type QuoteDiagnostic = {
  strengths: string[];
  weaknesses: string[];
  scopeRisks: string[];
  missingInformation: string[];
};

export type ObjectionResponse = {
  objection: string;
  response: string;
};

export type OpportunityVerdictStatus =
  | "send"
  | "raise_price"
  | "reduce_scope"
  | "clarify"
  | "negotiate"
  | "follow_up";

export type OpportunityFinalVerdict = {
  status: OpportunityVerdictStatus;
  headline: string;
  summary: string;
  nextMove: string;
};

export type OfferAnalysisReport = {
  reportVersion: "offer_v1";
  opportunityScore: number;
  confidence: OpportunityConfidence;
  priceAnalysis: OpportunityPriceAnalysis;
  quoteDiagnostic: QuoteDiagnostic;
  improvedProposal: string;
  clientReply: string;
  objectionResponses: ObjectionResponse[];
  actionPlan: string[];
  finalVerdict: OpportunityFinalVerdict;
};

export type ReportVersion = "offer_v1" | "resell_v1";

export type StoredAnalysis = {
  id: string;
  createdAt: string;
  prospectName: string;
  userProfession?: string;
  serviceType?: string;
  proposedPrice: number;
  goal?: OpportunityGoal;
  reportVersion: ReportVersion;
  inputPayload?: Partial<OpportunityInput>;
  report: OfferAnalysisReport;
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
