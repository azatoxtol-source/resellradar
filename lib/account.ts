import type { SupabaseClient, User } from "@supabase/supabase-js";
import { demoAnalyses } from "@/lib/demo-data";
import { normalizeStoredAnalysis } from "@/lib/report-utils";
import { isUnauthenticatedError } from "@/lib/supabase/auth-errors";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StoredAnalysis, UsageState, UserPlan, UserProfile } from "@/lib/types";

export const FREE_ANALYSIS_LIMIT = 3;
export const PRO_ANALYSIS_LIMIT = 30;

export class SupabaseDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseDataError";
  }
}

type ProfileRow = {
  id: string;
  plan: string | null;
};

export type AccountData = {
  user: Pick<User, "id" | "email"> | null;
  profile: UserProfile;
  usage: UsageState;
  analyses: StoredAnalysis[];
};

export function buildUsageState(
  plan: UserPlan,
  analysisCount: number,
  isDemoMode = false
): UsageState {
  const planLimit = getPlanAnalysisLimit(plan);

  return {
    plan,
    analysisCount,
    planLimit,
    remainingAnalyses: Math.max(0, planLimit - analysisCount),
    resetsAt: getNextMonthStart().toISOString(),
    isLimitReached: analysisCount >= planLimit,
    isDemoMode
  };
}

export function getPlanAnalysisLimit(plan: UserPlan) {
  return plan === "pro" ? PRO_ANALYSIS_LIMIT : FREE_ANALYSIS_LIMIT;
}

export async function getDashboardAccountData(): Promise<AccountData> {
  const configStatus = getSupabaseConfigStatus();

  if (configStatus === "demo") {
    return {
      user: null,
      profile: { id: "demo-user", email: "demo@offrepilot.local", plan: "free" },
      usage: buildUsageState("free", demoAnalyses.length, true),
      analyses: demoAnalyses
    };
  }

  if (configStatus === "invalid") {
    throw new SupabaseDataError(
      "Configuration Supabase incomplète. Vérifie les variables d'environnement."
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase server client is unavailable.");
  }

  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError && !isUnauthenticatedError(authError)) {
    throw new SupabaseDataError("Impossible de vérifier la session Supabase.");
  }

  if (authError || !user) {
    return {
      user: null,
      profile: { id: "", plan: "free" },
      usage: buildUsageState("free", 0),
      analyses: []
    };
  }

  const profile = await ensureUserProfile(supabase, user);
  const [analyses, analysisCount] = await Promise.all([
    fetchUserAnalyses(supabase, user.id),
    countUserAnalyses(supabase, user.id)
  ]);

  return {
    user: { id: user.id, email: user.email },
    profile,
    usage: buildUsageState(profile.plan, analysisCount),
    analyses
  };
}

export async function ensureUserProfile(
  supabase: SupabaseClient,
  user: Pick<User, "id" | "email">
): Promise<UserProfile> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, plan")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new SupabaseDataError("Impossible de charger le plan utilisateur.");
  }

  if (data) {
    const profile = data as ProfileRow;
    return {
      id: profile.id,
      email: user.email,
      plan: normalizePlan(profile.plan)
    };
  }

  const { data: created, error: createError } = await supabase
    .from("profiles")
    .insert({ id: user.id, plan: "free" })
    .select("id, plan")
    .single();

  if (createError) {
    throw new SupabaseDataError("Impossible de créer le profil utilisateur.");
  }

  if (created) {
    const profile = created as ProfileRow;
    return {
      id: profile.id,
      email: user.email,
      plan: normalizePlan(profile.plan)
    };
  }

  return {
    id: user.id,
    email: user.email,
    plan: "free"
  };
}

export async function countUserAnalyses(supabase: SupabaseClient, userId: string) {
  const monthStart = getCurrentMonthStart().toISOString();
  const { count, error } = await supabase
    .from("analyses")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", monthStart);

  if (error) {
    throw new SupabaseDataError("Impossible de vérifier le quota d'analyses.");
  }

  return count ?? 0;
}

export async function fetchUserAnalyses(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("analyses")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new SupabaseDataError("Impossible de charger l'historique des opportunités.");
  }

  return (data ?? [])
    .map(mapAnalysisRow)
    .filter((analysis): analysis is StoredAnalysis => analysis !== null);
}

function mapAnalysisRow(row: Record<string, unknown>) {
  return normalizeStoredAnalysis({
    id: row.id,
    createdAt: row.created_at,
    prospectName: row.report_version === "offer_v1" ? row.item_name : undefined,
    userProfession: row.report_version === "offer_v1" ? row.brand : undefined,
    serviceType: row.report_version === "offer_v1" ? row.item_type : undefined,
    proposedPrice: row.current_price,
    goal: row.report_version === "offer_v1" ? row.sale_goal : undefined,
    reportVersion: row.report_version,
    inputPayload: row.input_payload,
    itemName: row.item_name,
    itemType: row.item_type,
    brand: row.brand,
    category: row.category,
    currentPrice: row.current_price,
    saleGoal: row.sale_goal,
    report: row.report
  });
}

function normalizePlan(plan: string | null | undefined): UserPlan {
  return plan === "pro" ? "pro" : "free";
}

function getCurrentMonthStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

function getNextMonthStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
}
